import type { FormEvent, ReactNode, RefObject } from "react";
import { useState } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { LinkedText, LinkPreview } from "../links/preview";
import { MediaView } from "./media-view";
import type { ActivePost, Post, Toggle, Visibility } from "./model";
import { isActive, MAX_CONTENT, postPath, profilePath, VISIBILITIES } from "./model";
import { PostActions } from "./post-actions";
import { Avatar, Icon, VisibilityPicker } from "./ui";

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});
function Time({ value, id }: { value: string; id: string }) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <a href={postPath(id)}>Xem bài viết</a>;
  return (
    <a href={postPath(id)} aria-label={`Mở bài viết lúc ${dateFormat.format(date)}`}>
      <time dateTime={value}>{dateFormat.format(date)}</time>
    </a>
  );
}

function EditPost({
  post,
  busy,
  save,
  cancel,
}: {
  post: ActivePost;
  busy: boolean;
  save: (text: string, visibility: Visibility) => void;
  cancel: () => void;
}) {
  const [text, setText] = useState(post.content ?? "");
  const [visibility, setVisibility] = useState(post.visibility);
  const length = Array.from(text).length;
  const disabled =
    busy ||
    length > MAX_CONTENT ||
    (!text.trim() && !post.media.length && !post.quotedPostId) ||
    (text === (post.content ?? "") && visibility === post.visibility);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disabled) save(text.trim(), visibility);
  }
  return (
    <form className="social-edit" onSubmit={submit}>
      <label htmlFor="social-edit-content">
        Nội dung bài viết
        <Textarea
          id="social-edit-content"
          autoFocus
          value={text}
          rows={4}
          disabled={busy}
          onChange={(event) => setText(event.currentTarget.value)}
        />
      </label>
      <LinkPreview text={text} />
      <div className="social-compose-tools">
        <VisibilityPicker value={visibility} onChange={setVisibility} disabled={busy} />
        <span className="social-count" data-over={length > MAX_CONTENT}>
          {length}/{MAX_CONTENT}
        </span>
        <Button className="button" type="button" disabled={busy} onClick={cancel}>
          Hủy
        </Button>
        <Button className="button button-primary" type="submit" disabled={disabled}>
          {busy ? "Đang lưu…" : "Lưu thay đổi"}
        </Button>
      </div>
    </form>
  );
}

export function PostTombstone({ post, featured }: { post: Post; featured?: boolean }) {
  if (isActive(post)) return null;
  return (
    <article className="social-post social-tombstone">
      <div>
        <Icon name="post" />
        <p>{post.isDeleted ? "Bài viết đã được xóa." : "Bài viết không còn khả dụng."}</p>
      </div>
      {!featured && Boolean(post.replyCount) && <a href={postPath(post.id)}>Xem cuộc trò chuyện</a>}
    </article>
  );
}

function PostByline({
  post,
  date,
  wrapper,
  featured,
  menu,
}: {
  post: ActivePost;
  date: ActivePost;
  wrapper: boolean;
  featured?: boolean;
  menu?: ReactNode;
}) {
  return (
    <>
      {wrapper && <RepostLabel post={post} featured={featured} />}
      <header className="social-byline">
        <a
          href={profilePath(date.author.username)}
          aria-label={`Hồ sơ của ${date.author.displayName}`}
        >
          <Avatar key={date.author.avatarUrl ?? date.author.id} user={date.author} />
        </a>
        <div className="social-byline-text">
          <a className="social-author" href={profilePath(date.author.username)}>
            {date.author.displayName}
          </a>
          <span>@{date.author.username}</span>
        </div>
        <div className="social-post-meta">
          <Time id={date.id} value={date.createdAt} />
          {date.editedAt && <span>Đã sửa</span>}
        </div>
        {menu}
      </header>
    </>
  );
}

function RepostLabel({ post, featured }: { post: ActivePost; featured?: boolean }) {
  return (
    <p className="social-repost-label">
      <Icon name="repost" />
      <span>
        <a href={profilePath(post.author.username)}>{post.author.displayName}</a> đã đăng lại
      </span>
      {featured && <Time id={post.id} value={post.createdAt} />}
    </p>
  );
}

function PostBody({
  post,
  threaded,
  priority,
}: {
  post: ActivePost;
  threaded?: boolean;
  priority?: boolean;
}) {
  return (
    <div className="social-post-body">
      {!threaded && post.parentId && (
        <a className="social-reply-context" href={postPath(post.parentId)}>
          <Icon name="reply" /> Đang trả lời một bài viết
        </a>
      )}
      {post.content && (
        <p className="social-post-copy">
          <LinkedText text={post.content} />
        </p>
      )}
      <LinkPreview text={post.content ?? ""} />
      <MediaView media={post.media} priority={priority} />
      {post.quotedPostId && <QuotedPost post={post.quotedPost} />}
    </div>
  );
}

function QuotedPost({ post }: { post: ActivePost["quotedPost"] }) {
  if (!post)
    return (
      <div className="social-quote">
        <p>Bài được trích dẫn không còn khả dụng.</p>
      </div>
    );
  return (
    <div className="social-quote">
      <a href={postPath(post.id)}>
        <Icon name="quote" />
        {post.author
          ? `${post.author.displayName} · @${post.author.username}`
          : "Xem bài được trích dẫn"}
      </a>
      {post.content && (
        <p>
          <LinkedText text={post.content} />
        </p>
      )}
      <LinkPreview text={post.content ?? ""} />
      <MediaView media={post.media} compact />
    </div>
  );
}

function UnavailableOriginal({
  authoredWrapper,
  busy,
  error,
  onUnrepost,
}: {
  authoredWrapper: boolean;
  busy: boolean;
  error: string;
  onUnrepost: () => void;
}) {
  return (
    <div className="social-reference">
      <p>Bài gốc không còn khả dụng.</p>
      {authoredWrapper && (
        <Button className="button" type="button" disabled={busy} onClick={onUnrepost}>
          Bỏ đăng lại
        </Button>
      )}
      {error && (
        <p className="social-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function PostError({ error }: { error: string }) {
  return (
    <p className="social-error" role="alert">
      {error}
    </p>
  );
}

export function PostOwnerMenu({
  menu,
  menuToggle,
  busy,
  onEdit,
  onDelete,
}: {
  menu: RefObject<HTMLDetailsElement | null>;
  menuToggle: RefObject<HTMLElement | null>;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <details
      ref={menu}
      className="social-post-menu"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        if (menu.current) menu.current.open = false;
        menuToggle.current?.focus();
      }}
    >
      <summary
        ref={(element) => {
          menuToggle.current = element;
        }}
        className="social-icon-button"
        aria-label="Tùy chọn bài viết"
      >
        <Icon name="more" />
      </summary>
      <div>
        <Button type="button" disabled={busy} onClick={onEdit}>
          <Icon name="pen" /> Sửa bài / quyền xem
        </Button>
        <Button type="button" disabled={busy} onClick={onDelete}>
          <Icon name="trash" /> Xóa bài viết
        </Button>
      </div>
    </details>
  );
}

function PostDeletePanel({
  busy,
  onCancel,
  onConfirm,
}: {
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="social-delete">
      <strong>Xóa bài viết này?</strong>
      <p>Không thể khôi phục nội dung đã xóa.</p>
      <Button className="button" type="button" autoFocus disabled={busy} onClick={onCancel}>
        Giữ bài viết
      </Button>
      <Button className="button social-danger" type="button" disabled={busy} onClick={onConfirm}>
        {busy ? "Đang xóa…" : "Xóa bài viết"}
      </Button>
    </div>
  );
}

export function PostCardView({
  post,
  target,
  user,
  featured,
  threaded,
  priority,
  wrapper,
  authoredWrapper,
  reposted,
  viewer,
  busy,
  error,
  panel,
  menu,
  closePanel,
  toggle,
  removeRepost,
  save,
  confirmDelete,
}: {
  post: ActivePost;
  target?: ActivePost;
  user: User | null;
  featured?: boolean;
  threaded?: boolean;
  priority?: boolean;
  wrapper: boolean;
  authoredWrapper: boolean;
  reposted: boolean;
  viewer?: ActivePost["interactions"];
  busy: boolean;
  error: string;
  panel: "edit" | "delete" | null;
  menu: ReactNode;
  closePanel: () => void;
  toggle: (action: Toggle, anchor?: HTMLElement | null) => void;
  removeRepost: () => void;
  save: (content: string, visibility: Visibility) => void;
  confirmDelete: () => void;
}) {
  const date = target ?? post;
  return (
    <article
      className="social-post"
      data-featured={Boolean(featured)}
      aria-label={target ? `Bài viết của ${target.author.displayName}` : "Bài đăng lại"}
    >
      {wrapper && <RepostLabel post={post} featured={featured} />}
      {!target ? (
        <UnavailableOriginal
          authoredWrapper={authoredWrapper}
          busy={busy}
          error={error}
          onUnrepost={removeRepost}
        />
      ) : (
        <>
          <PostByline post={post} date={date} wrapper={wrapper} featured={featured} menu={menu} />
          {panel === "edit" ? (
            <EditPost post={target} busy={busy} cancel={closePanel} save={save} />
          ) : (
            <PostBody post={target} threaded={threaded} priority={priority} />
          )}
          {panel === "delete" && (
            <PostDeletePanel busy={busy} onCancel={closePanel} onConfirm={confirmDelete} />
          )}
          {target.visibility !== "PUBLIC" && (
            <p className="social-visibility-note">{VISIBILITIES[target.visibility]}</p>
          )}
          <PostActions
            post={target}
            user={user}
            featured={featured}
            wrapper={wrapper}
            reposted={reposted}
            viewer={viewer}
            busy={busy}
            toggle={toggle}
          />
          {error && <PostError error={error} />}
        </>
      )}
    </article>
  );
}
