import MaximizeIcon from "lucide-react/icons/maximize-2";
import MinimizeIcon from "lucide-react/icons/minimize-2";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { FormEvent, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { playSound } from "../lib/feedback";
import { SPRING_TACTILE } from "../lib/motion";
import { LinkPreview } from "../links/preview";
import type { User } from "../session";
import type {
  CreateRequest,
  MediaKind,
  MediaPayload,
  Placement,
  Post,
  UploadSignature,
  Visibility,
} from "./model";
import {
  classifyMedia,
  composePayload,
  createRequest,
  isActive,
  MAX_CONTENT,
  MAX_MEDIA,
  mediaPayload,
  moveMediaItem,
  postPath,
  resolveMediaLayout,
  signedUpload,
} from "./model";
import { errorLabel, useQuery } from "./requests";
import { Avatar, Icon, Loading, Message, VisibilityPicker } from "./ui";

type Attachment = { id: number; file: File; kind: MediaKind };
type ComposerContext = ReturnType<typeof useQuery<Post>>;

function placementDraftName(placement: Placement) {
  if (placement.parentId) return `reply:${placement.parentId}`;
  if (placement.quotedPostId) return `quote:${placement.quotedPostId}`;
  return "new";
}

function composerPrompt(placement: Placement) {
  if (placement.parentId) return { title: "Đăng trả lời", placeholder: "Viết lời trả lời…" };
  if (placement.quotedPostId)
    return { title: "Đăng trích dẫn", placeholder: "Thêm lời bình của bạn…" };
  return { title: "Đăng bài", placeholder: "Bạn đang nghĩ gì?" };
}

function blocksComposer(
  inline: boolean,
  targetId: string | undefined,
  placement: Placement,
  context: ComposerContext,
) {
  return (
    !inline &&
    Boolean(targetId) &&
    (!isActive(context.data) ||
      (Boolean(placement.quotedPostId) && context.data.visibility !== "PUBLIC"))
  );
}

async function uploadAttachments(
  attachments: Attachment[],
  uploads: Map<number, MediaPayload>,
  signal: AbortSignal,
  setProgress: (value: string) => void,
): Promise<MediaPayload[]> {
  const results: MediaPayload[] = new Array(attachments.length);
  let cursor = 0;
  let completed = 0;
  let failure: unknown;
  const worker = async () => {
    while (!failure && cursor < attachments.length) {
      const order = cursor++;
      const item = attachments[order];
      let uploaded = uploads.get(item.id);
      if (!uploaded) {
        try {
          setProgress("Đang tải tệp đính kèm…");
          const signature = await api<UploadSignature>(
            `/media/upload-signature?folder=posts&mediaType=${item.kind}`,
            { auth: true, signal },
          );
          const transfer = signedUpload(item.file, signature);
          const response = await fetch(transfer.url, {
            method: "POST",
            body: transfer.body,
            signal,
          });
          if (!response.ok)
            throw new Error(`Không tải được “${item.file.name}”. Vui lòng thử lại.`);
          uploaded = mediaPayload(await response.json(), item.kind, order);
          uploads.set(item.id, uploaded);
        } catch (error) {
          failure ??= error;
          return;
        }
      }
      results[order] = { ...uploaded, order };
      completed++;
      setProgress(`Đã tải ${completed}/${attachments.length} tệp…`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, attachments.length) }, worker));
  if (failure) throw failure;
  return results;
}

type MediaSize = { width: number; height: number };

function VisualAttachmentTile({
  item,
  visualIndex,
  visualCount,
  disabled,
  onDimensions,
  onMove,
  remove,
}: {
  item: Attachment;
  visualIndex: number;
  visualCount: number;
  disabled: boolean;
  onDimensions: (id: number, size: MediaSize) => void;
  onMove: (direction: -1 | 1) => void;
  remove: () => void;
}) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(item.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [item.file]);

  return (
    <m.li
      layout="position"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={SPRING_TACTILE}
      className="social-media-cell social-compose-tile"
      data-kind={item.kind}
      data-index={visualIndex}
    >
      {preview &&
        (item.kind === "video" ? (
          <>
            <video
              src={preview}
              preload="metadata"
              muted
              playsInline
              tabIndex={-1}
              aria-hidden="true"
              onLoadedMetadata={(event) => {
                const { videoWidth, videoHeight } = event.currentTarget;
                if (videoWidth > 0 && videoHeight > 0)
                  onDimensions(item.id, { width: videoWidth, height: videoHeight });
              }}
            />
            <span className="social-media-play social-compose-play" aria-hidden="true">
              <Icon name="play" />
            </span>
          </>
        ) : (
          <img
            src={preview}
            alt={item.file.name}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0)
                onDimensions(item.id, { width: naturalWidth, height: naturalHeight });
            }}
          />
        ))}
      {visualCount > 1 && (
        <span className="social-compose-order" aria-hidden="true">
          {visualIndex + 1}
        </span>
      )}
      <Button
        className="social-compose-remove"
        type="button"
        disabled={disabled}
        onClick={remove}
        aria-label={`Bỏ tệp ${item.file.name}`}
      >
        <Icon name="close" />
      </Button>
      {visualCount > 1 && (
        <div className="social-compose-reorder">
          <Button
            className="social-compose-step"
            type="button"
            disabled={disabled || visualIndex === 0}
            onClick={() => onMove(-1)}
            aria-label={`Đưa ${item.file.name} lên trước`}
          >
            <Icon name="chevronLeft" />
          </Button>
          <Button
            className="social-compose-step"
            type="button"
            disabled={disabled || visualIndex === visualCount - 1}
            onClick={() => onMove(1)}
            aria-label={`Đưa ${item.file.name} ra sau`}
          >
            <Icon name="chevron" />
          </Button>
        </div>
      )}
    </m.li>
  );
}

function AudioAttachmentRow({
  item,
  disabled,
  remove,
}: {
  item: Attachment;
  disabled: boolean;
  remove: () => void;
}) {
  return (
    <li>
      <span className="social-audio-icon" aria-hidden="true">
        <Icon name="audio" />
      </span>
      <span>{item.file.name}</span>
      <Button
        className="social-icon-button"
        type="button"
        disabled={disabled}
        onClick={remove}
        aria-label={`Bỏ tệp ${item.file.name}`}
      >
        <Icon name="close" />
      </Button>
    </li>
  );
}

function ComposerReference({
  targetId,
  placement,
  context,
  blocked,
}: {
  targetId?: string;
  placement: Placement;
  context: ComposerContext;
  blocked: boolean;
}) {
  if (!targetId) return null;
  if (context.loading) return <Loading label="Đang mở bài gốc…" />;
  if (context.error)
    return (
      <Message
        title="Không tải được bài gốc"
        error
        action={
          <Button className="button" type="button" onClick={context.reload}>
            Thử lại
          </Button>
        }
      >
        {context.error}
      </Message>
    );
  if (!isActive(context.data)) return <Message title="Bài gốc không còn khả dụng" />;
  return (
    <div className="social-reference">
      <a href={postPath(context.data.id)}>
        {placement.parentId ? "Trả lời" : "Trích dẫn"} @{context.data.author.username}
      </a>
      <p>{context.data.content || "Bài viết có tệp đính kèm"}</p>
      {blocked && <p role="alert">Chỉ có thể trích dẫn bài viết công khai.</p>}
    </div>
  );
}

function AttachmentList({
  attachments,
  disabled,
  remove,
  reorder,
}: {
  attachments: Attachment[];
  disabled: boolean;
  remove: (id: number) => void;
  reorder: (fromId: number, toId: number) => void;
}) {
  const [sizes, setSizes] = useState<Record<number, MediaSize>>({});
  if (!attachments.length) return null;

  const visual = attachments.filter((item) => item.kind !== "audio");
  const audio = attachments.filter((item) => item.kind === "audio");
  const { layout } = resolveMediaLayout(
    visual.map((item) => sizes[item.id] ?? { width: null, height: null }),
  );
  const handleDimensions = (id: number, size: MediaSize) => {
    setSizes((current) => {
      const prev = current[id];
      if (prev && prev.width === size.width && prev.height === size.height) return current;
      return { ...current, [id]: size };
    });
  };

  return (
    <section className="social-compose-media" aria-label="Tệp đính kèm">
      {visual.length > 0 && (
        <>
          <ul
            className={
              visual.length === 1
                ? "social-media-single social-compose-grid"
                : "social-media-grid social-compose-grid"
            }
            data-layout={layout}
            data-count={visual.length}
            data-composer="true"
            data-overflow-rows={visual.length > 5 || undefined}
            aria-label="Xem trước ảnh và video đính kèm"
          >
            <AnimatePresence initial={false}>
              {visual.map((item, visualIndex) => (
                <VisualAttachmentTile
                  key={item.id}
                  item={item}
                  visualIndex={visualIndex}
                  visualCount={visual.length}
                  disabled={disabled}
                  onDimensions={handleDimensions}
                  onMove={(direction) => {
                    const target = visual[visualIndex + direction];
                    if (target) reorder(item.id, target.id);
                  }}
                  remove={() => remove(item.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
          {visual.length > 5 && (
            <p className="social-compose-media-hint">
              5 mục đầu hiển thị trên bảng tin · +{visual.length - 5} mục trong trình xem
            </p>
          )}
        </>
      )}
      {audio.length > 0 && (
        <ul className="social-attachments" aria-label="Tệp âm thanh đính kèm">
          {audio.map((item) => (
            <AudioAttachmentRow
              key={item.id}
              item={item}
              disabled={disabled}
              remove={() => remove(item.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function ComposerTools({
  inline,
  placement,
  visibility,
  setVisibility,
  attachments,
  progress,
  length,
  contextBlocked,
  title,
  text,
  pick,
}: {
  inline: boolean;
  placement: Placement;
  visibility: Visibility;
  setVisibility: (value: Visibility) => void;
  attachments: Attachment[];
  progress: string;
  length: number;
  contextBlocked: boolean;
  title: string;
  text: string;
  pick: (files: FileList | null) => void;
}) {
  const disabled = Boolean(progress);
  const attachmentDisabled = disabled || attachments.length >= MAX_MEDIA;
  return (
    <footer className="social-compose-tools">
      <label
        htmlFor="social-attachment"
        className="social-file social-icon-button"
        title="Đính kèm ảnh, video hoặc âm thanh"
        aria-disabled={attachmentDisabled}
      >
        <Icon name="clip" />
        <span className="social-sr">Đính kèm ảnh, video hoặc âm thanh</span>
        <Input
          id="social-attachment"
          aria-label="Đính kèm ảnh, video hoặc âm thanh"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,audio/*,.mov,.m4a"
          disabled={attachmentDisabled}
          onChange={(event) => {
            pick(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      </label>
      <VisibilityPicker value={visibility} onChange={setVisibility} disabled={disabled} />
      <span
        className="social-count"
        role="status"
        data-over={length > MAX_CONTENT}
        aria-label={`${length} trên ${MAX_CONTENT} ký tự`}
      >
        {length}/{MAX_CONTENT}
      </span>
      <Button
        className="button button-primary"
        type="submit"
        disabled={
          disabled ||
          contextBlocked ||
          length > MAX_CONTENT ||
          (!text.trim() && !attachments.length)
        }
      >
        {title}
      </Button>
      {inline && <span className="social-sr">Bài viết sẽ xuất hiện ngay trong bảng tin.</span>}
      {placement.parentId && <span className="social-sr">Nội dung sẽ là lời trả lời.</span>}
    </footer>
  );
}

function ComposerStatus({
  progress,
  notice,
  published,
  placement,
}: {
  progress: string;
  notice: string;
  published?: Post;
  placement: Placement;
}) {
  return (
    <>
      {progress && <Loading label={progress} />}
      {notice && (
        <p className="social-error" role="alert">
          {notice}
        </p>
      )}
      {published && (
        <p className="social-success" role="status">
          {placement.parentId ? "Đã gửi lời trả lời." : "Đã đăng bài."}{" "}
          <a href={postPath(published.id)}>Xem bài vừa đăng</a>
        </p>
      )}
    </>
  );
}

function ComposerForm({
  user,
  inline,
  placement,
  context,
  contextBlocked,
  targetId,
  text,
  textArea,
  setText,
  visibility,
  setVisibility,
  attachments,
  progress,
  notice,
  published,
  length,
  placeholder,
  title,
  pick,
  remove,
  reorder,
  submit,
}: {
  user: User;
  inline: boolean;
  placement: Placement;
  context: ComposerContext;
  contextBlocked: boolean;
  targetId?: string;
  text: string;
  textArea: RefObject<HTMLTextAreaElement | null>;
  setText: (value: string) => void;
  visibility: Visibility;
  setVisibility: (value: Visibility) => void;
  attachments: Attachment[];
  progress: string;
  notice: string;
  published?: Post;
  length: number;
  placeholder: string;
  title: string;
  pick: (files: FileList | null) => void;
  remove: (id: number) => void;
  reorder: (fromId: number, toId: number) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const expandLabel = expanded ? "Thu gọn ô soạn" : "Mở rộng ô soạn";
  return (
    <form className="social-composer" data-inline={inline} onSubmit={submit}>
      {!inline && (
        <ComposerReference
          targetId={targetId}
          placement={placement}
          context={context}
          blocked={contextBlocked}
        />
      )}
      <div className="social-compose-text">
        <Avatar key={user.avatarUrl ?? user.id} user={user} />
        <Textarea
          ref={textArea}
          aria-label={placeholder}
          placeholder={placeholder}
          value={text}
          rows={inline ? 2 : 6}
          onChange={(event) => setText(event.currentTarget.value)}
          disabled={Boolean(progress)}
        />
        {inline && (
          <button
            type="button"
            className="social-icon-button"
            title={expandLabel}
            aria-label={expandLabel}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <MinimizeIcon size={17} /> : <MaximizeIcon size={17} />}
          </button>
        )}
      </div>
      <LinkPreview text={text} />
      <AttachmentList
        attachments={attachments}
        disabled={Boolean(progress)}
        remove={remove}
        reorder={reorder}
      />
      <ComposerTools
        inline={inline}
        placement={placement}
        visibility={visibility}
        setVisibility={setVisibility}
        attachments={attachments}
        progress={progress}
        length={length}
        contextBlocked={contextBlocked}
        title={title}
        text={text}
        pick={pick}
      />
      <ComposerStatus
        progress={progress}
        notice={notice}
        published={inline ? published : undefined}
        placement={placement}
      />
    </form>
  );
}

function PublishedPostNotice({
  post,
  placement,
  onContinue,
}: {
  post: Post;
  placement: Placement;
  onContinue: () => void;
}) {
  return (
    <Message
      title={placement.parentId ? "Đã đăng lời trả lời" : "Đã đăng bài"}
      action={
        <>
          <Button asChild className="button button-primary">
            <a href={postPath(post.id)}>
              Xem bài vừa đăng <Icon name="arrow" />
            </a>
          </Button>
          <Button className="button" type="button" onClick={onContinue}>
            Viết tiếp
          </Button>
        </>
      }
    >
      Nội dung đã được lưu với chế độ hiển thị bạn chọn.
    </Message>
  );
}

export function Composer({
  user,
  placement = {},
  inline = false,
  onCreated,
}: {
  user: User;
  placement?: Placement;
  inline?: boolean;
  onCreated?: (post: Post) => void;
}) {
  const draftKey = `mxh:draft:post:${user.id}:${placementDraftName(placement)}`;
  const [text, setText] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? "";
    } catch {
      return "";
    }
  });
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState("");
  const [published, setPublished] = useState<Post>();
  const request = useRef<AbortController | null>(null);
  const uploads = useRef(new Map<number, MediaPayload>());
  const intent = useRef<CreateRequest | null>(null);
  const serial = useRef(0);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const targetId = placement.parentId ?? placement.quotedPostId;
  const context = useQuery<Post>(!inline && targetId ? postPath(targetId) : undefined, true);
  const contextBlocked = blocksComposer(inline, targetId, placement, context);
  const { title, placeholder } = composerPrompt(placement);
  const length = Array.from(text).length;
  useEffect(() => {
    try {
      if (text) sessionStorage.setItem(draftKey, text);
      else sessionStorage.removeItem(draftKey);
    } catch {
      // Draft persistence is best effort when browser storage is unavailable.
    }
  }, [draftKey, text]);
  useEffect(() => () => request.current?.abort(), []);

  function pick(files: FileList | null) {
    if (!files?.length) return;
    const selected: Attachment[] = [];
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      if (attachments.length + selected.length >= MAX_MEDIA) {
        errors.push(`Chỉ được đính kèm tối đa ${MAX_MEDIA} tệp.`);
        break;
      }
      try {
        selected.push({
          file,
          kind: classifyMedia(file),
          id: serial.current++,
        });
      } catch (error) {
        errors.push(errorLabel(error, "Không thể thêm tệp này."));
      }
    }
    setAttachments((current) => [...current, ...selected]);
    setNotice(errors.join(" "));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || contextBlocked) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setNotice("");
    setPublished(undefined);
    try {
      const staged = await uploadAttachments(attachments, uploads.current, signal, setProgress);
      const body = composePayload(text, visibility, staged, placement);
      const current = createRequest(body, intent.current);
      intent.current = current;
      setProgress("Đang đăng…");
      const post = await api<Post>("/posts", {
        method: "POST",
        body,
        auth: true,
        signal,
        idempotencyKey: current.key,
      });
      if (signal.aborted) return;
      setPublished(post);
      setText("");
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // Ignore unavailable storage after a successful post.
      }
      setAttachments([]);
      setVisibility("PUBLIC");
      uploads.current.clear();
      intent.current = null;
      playSound(placement.parentId ? "comment" : "post");
      onCreated?.(post);
    } catch (error) {
      if (!signal.aborted)
        setNotice(errorLabel(error, "Không đăng được bài. Bản nháp vẫn được giữ, hãy thử lại."));
    } finally {
      if (request.current === controller) request.current = null;
      if (!signal.aborted) setProgress("");
    }
  }

  if (published && !inline)
    return (
      <PublishedPostNotice
        post={published}
        placement={placement}
        onContinue={() => setPublished(undefined)}
      />
    );

  function removeAttachment(id: number) {
    uploads.current.delete(id);
    setAttachments((current) => current.filter((item) => item.id !== id));
    setNotice("");
  }

  function reorderAttachments(fromId: number, toId: number) {
    setAttachments((current) => {
      const fromIndex = current.findIndex((item) => item.id === fromId);
      const toIndex = current.findIndex((item) => item.id === toId);
      return moveMediaItem(current, fromIndex, toIndex);
    });
  }

  return (
    <ComposerForm
      user={user}
      inline={inline}
      placement={placement}
      context={context}
      contextBlocked={contextBlocked}
      targetId={targetId}
      text={text}
      textArea={textArea}
      setText={setText}
      visibility={visibility}
      setVisibility={setVisibility}
      attachments={attachments}
      progress={progress}
      notice={notice}
      published={published}
      length={length}
      placeholder={placeholder}
      title={title}
      pick={pick}
      remove={removeAttachment}
      reorder={reorderAttachments}
      submit={(event) => void submit(event)}
    />
  );
}
