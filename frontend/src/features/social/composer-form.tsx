import type { FormEvent, RefObject } from "react";
import { useState } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { LinkPreview } from "../links/preview";
import { type Attachment, AttachmentList } from "./attachment-list";
import type { Placement, Post, Visibility } from "./model";
import { isActive, MAX_CONTENT, MAX_MEDIA, postPath } from "./model";
import type { useQuery } from "./requests";
import { Avatar, Icon, Loading, Message, VisibilityPicker } from "./ui";

type ComposerContext = ReturnType<typeof useQuery<Post>>;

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

export function ComposerForm({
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
            <Icon name={expanded ? "minimize" : "maximize"} size={17} />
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

export function PublishedPostNotice({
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
