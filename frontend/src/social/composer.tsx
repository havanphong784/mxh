import type { FormEvent, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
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
  postPath,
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

function AttachmentPreview({
  item,
  disabled,
  remove,
}: {
  item: Attachment;
  disabled: boolean;
  remove: () => void;
}) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (item.kind !== "image") return;
    const url = URL.createObjectURL(item.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [item]);
  return (
    <li>
      {preview ? <img src={preview} alt="" /> : <Icon name="clip" />}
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
}: {
  attachments: Attachment[];
  disabled: boolean;
  remove: (id: number) => void;
}) {
  if (!attachments.length) return null;
  return (
    <ul className="social-attachments" aria-label="Tệp đính kèm">
      {attachments.map((item) => (
        <AttachmentPreview
          key={item.id}
          item={item}
          disabled={disabled}
          remove={() => remove(item.id)}
        />
      ))}
    </ul>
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
  submit: (event: FormEvent<HTMLFormElement>) => void;
}) {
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
      </div>
      <LinkPreview text={text} />
      <AttachmentList attachments={attachments} disabled={Boolean(progress)} remove={remove} />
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
      submit={(event) => void submit(event)}
    />
  );
}
