import type { FormEvent, ReactNode, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { Button } from "../components/ui/button";
import { RollingCount } from "../components/ui/RollingCount";
import { Textarea } from "../components/ui/textarea";
import { playSound, spawnActionBurst } from "../lib/feedback";
import { LinkedText, LinkPreview } from "../links/preview";
import type { User } from "../session";
import type { ActivePost, Post, PostChange, Toggle, Visibility } from "./model";
import {
  composePath,
  editPayload,
  isActive,
  MAX_CONTENT,
  postPath,
  postToggle,
  profilePath,
  repostTarget,
  VISIBILITIES,
} from "./model";
import { errorLabel } from "./requests";
import { Avatar, Icon, MediaView, VisibilityPicker } from "./ui";

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});
const countFormat = new Intl.NumberFormat("vi-VN", { notation: "compact" });
const login = "/login";
const labels: Record<Toggle, [string, string]> = {
  like: ["Thích", "Bỏ thích"],
  repost: ["Đăng lại", "Bỏ đăng lại"],
  bookmark: ["Lưu bài", "Bỏ lưu bài"],
};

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

type CardProps = {
  post: Post;
  user: User | null;
  change: (change: PostChange) => void;
  featured?: boolean;
  threaded?: boolean;
  priority?: boolean;
};

function PostTombstone({ post, featured }: { post: Post; featured?: boolean }) {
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

function ActionButton({
  action,
  active,
  count,
  user,
  busy,
  toggle,
}: {
  action: Toggle;
  active: boolean;
  count: number;
  user: User | null;
  busy: boolean;
  toggle: (action: Toggle, anchor?: HTMLElement | null) => void;
}) {
  const label = labels[action][Number(active)] ?? labels[action][0];
  if (!user)
    return (
      <a
        className="social-post-action"
        title={label}
        aria-label={`${label} · Đăng nhập`}
        href={login}
      >
        <Icon name={action === "like" ? "heart" : action} />
        {count > 0 && <span>{countFormat.format(count)}</span>}
      </a>
    );
  return (
    <Button
      className="social-post-action"
      type="button"
      title={label}
      aria-label={`${label}${count ? `: ${count}` : ""}`}
      aria-pressed={active}
      disabled={busy}
      onClick={(event) => toggle(action, event.currentTarget)}
    >
      <Icon name={action === "like" ? "heart" : action} active={active} />
      {count > 0 && <RollingCount value={count} format={(n) => countFormat.format(n)} />}
    </Button>
  );
}

function PostActions({
  post,
  user,
  featured,
  wrapper,
  reposted,
  viewer,
  busy,
  toggle,
}: {
  post: ActivePost;
  user: User | null;
  featured?: boolean;
  wrapper: boolean;
  reposted: boolean;
  viewer: ActivePost["interactions"] | undefined;
  busy: boolean;
  toggle: (action: Toggle) => void;
}) {
  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: This group includes navigation links and action buttons, so fieldset semantics would be misleading. */}
      <footer className="social-post-actions" role="group" aria-label="Tương tác bài viết">
        <a
          className="social-post-action"
          href={featured && !wrapper ? "#social-replies" : `${postPath(post.id)}#social-replies`}
          aria-label={`Xem ${post.counters.replyCount} trả lời`}
          title="Trả lời"
        >
          <Icon name="reply" />
          {post.counters.replyCount > 0 && (
            <span>{countFormat.format(post.counters.replyCount)}</span>
          )}
        </a>
        <ActionButton
          action="like"
          active={Boolean(viewer?.isLiked)}
          count={post.counters.likeCount}
          user={user}
          busy={busy}
          toggle={toggle}
        />
        {(post.visibility === "PUBLIC" || reposted) && (
          <ActionButton
            action="repost"
            active={reposted}
            count={post.counters.repostCount}
            user={user}
            busy={busy}
            toggle={toggle}
          />
        )}
        {post.visibility === "PUBLIC" && (
          <a
            className="social-post-action"
            title="Trích dẫn"
            aria-label="Trích dẫn"
            href={user ? composePath({ quotedPostId: post.id }) : login}
          >
            <Icon name="quote" />
            {post.counters.quoteCount > 0 && (
              <span>{countFormat.format(post.counters.quoteCount)}</span>
            )}
          </a>
        )}
        <ActionButton
          action="bookmark"
          active={Boolean(viewer?.isBookmarked)}
          count={post.counters.bookmarkCount}
          user={user}
          busy={busy}
          toggle={toggle}
        />
      </footer>
    </>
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

function PostOwnerMenu({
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

function PostCardView({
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

export function PostCard({ post, user, change, featured, threaded, priority }: CardProps) {
  const target = repostTarget(post);
  const [panel, setPanel] = useState<"edit" | "delete" | null>(null);
  const [busy, setBusy] = useState<Toggle | "edit" | "delete" | null>(null);
  const [error, setError] = useState("");
  const [viewerState, setViewerState] = useState<ActivePost["interactions"]>();
  const menu = useRef<HTMLDetailsElement>(null);
  const menuToggle = useRef<HTMLElement>(null);
  const lock = useRef(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node))
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  async function perform(
    action: NonNullable<typeof busy>,
    task: (signal: AbortSignal) => Promise<void>,
  ) {
    if (!user || lock.current) return;
    lock.current = true;
    const controller = new AbortController();
    request.current = controller;
    setBusy(action);
    setError("");
    try {
      await task(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted)
        setError(errorLabel(failure, "Không thực hiện được thao tác. Vui lòng thử lại."));
    } finally {
      lock.current = false;
      if (!controller.signal.aborted) setBusy(null);
    }
  }
  function closePanel() {
    setPanel(null);
    setError("");
    menuToggle.current?.focus();
  }

  if (!isActive(post)) return <PostTombstone post={post} featured={featured} />;

  const wrapper = Boolean(post.repostOfId);
  const authoredWrapper = wrapper && post.author.id === user?.id;
  const isOwner = !wrapper && target?.author.id === user?.id && Boolean(user);
  const viewer = target && (viewerState ?? target.interactions);
  const reposted = Boolean(authoredWrapper || viewer?.isReposted);

  async function toggle(action: Toggle, anchor?: HTMLElement | null) {
    if (!target) return;
    await perform(action, async (signal) => {
      // Embedded originals may omit viewer flags. Check the target, not the wrapper, before toggling.
      const current = wrapper
        ? await api<Post>(postPath(target.id), { auth: true, signal })
        : target;
      if (!isActive(current)) throw new Error("Bài gốc không còn khả dụng.");
      const source = authoredWrapper
        ? {
            ...current,
            interactions: { ...current.interactions, isReposted: true },
          }
        : current;
      const next = postToggle(source, action);
      const response = await api<
        | {
            liked?: boolean;
            bookmarked?: boolean;
            reposted?: boolean;
            likeCount?: number;
            repostCount?: number;
          }
        | undefined
      >(next.path, { method: next.method, auth: true, signal });
      if (signal.aborted) return;
      const active = next.active
        ? ((action === "like"
            ? response?.liked
            : action === "bookmark"
              ? response?.bookmarked
              : response?.reposted) ?? true)
        : false;
      playSound(active ? action : "unlike");
      if (active) {
        spawnActionBurst(anchor ?? null, action);
        if (anchor) {
          anchor.removeAttribute("data-fx");
          void anchor.offsetWidth;
          anchor.dataset.fx = action;
          window.setTimeout(() => {
            if (anchor.dataset.fx === action) anchor.removeAttribute("data-fx");
          }, 600);
        }
      }
      const countKey =
        action === "like" ? "likeCount" : action === "repost" ? "repostCount" : "bookmarkCount";
      const count =
        action === "like"
          ? response?.likeCount
          : action === "repost"
            ? response?.repostCount
            : undefined;
      const flag =
        action === "like" ? "isLiked" : action === "bookmark" ? "isBookmarked" : "isReposted";
      if (wrapper) setViewerState({ ...source.interactions, [flag]: active });
      change({
        id: source.id,
        kind: "toggle",
        action,
        active,
        count:
          count ??
          Math.max(
            0,
            source.counters[countKey] + Number(active) - Number(source.interactions[flag]),
          ),
      });
      if (authoredWrapper && action === "repost" && !active)
        change({ id: post.id, kind: "delete" });
    });
  }

  let ownedMenu: ReactNode;
  if (isOwner)
    ownedMenu = (
      <PostOwnerMenu
        menu={menu}
        menuToggle={menuToggle}
        busy={busy !== null}
        onEdit={() => {
          if (menu.current) menu.current.open = false;
          setError("");
          setPanel("edit");
        }}
        onDelete={() => {
          if (menu.current) menu.current.open = false;
          setError("");
          setPanel("delete");
        }}
      />
    );

  return (
    <PostCardView
      post={post}
      target={target}
      user={user}
      featured={featured}
      threaded={threaded}
      priority={priority}
      wrapper={wrapper}
      authoredWrapper={authoredWrapper}
      reposted={reposted}
      viewer={viewer}
      busy={busy !== null}
      error={error}
      panel={panel}
      menu={ownedMenu}
      closePanel={closePanel}
      toggle={(action, anchor) => void toggle(action, anchor)}
      removeRepost={() =>
        void perform("repost", async (signal) => {
          if (!post.repostOfId) return;
          await api<void>(`${postPath(post.repostOfId)}/repost`, {
            method: "DELETE",
            auth: true,
            signal,
          });
          if (!signal.aborted) {
            playSound("unlike");
            change({ id: post.id, kind: "delete" });
          }
        })
      }
      save={(content, visibility) => {
        if (!target) return;
        void perform("edit", async (signal) => {
          const edited = await api<Post>(postPath(target.id), {
            method: "PATCH",
            body: editPayload(target, content, visibility),
            auth: true,
            signal,
          });
          if (!signal.aborted && isActive(edited)) {
            change({ id: target.id, kind: "edit", post: edited });
            closePanel();
          }
        });
      }}
      confirmDelete={() => {
        if (!target) return;
        void perform("delete", async (signal) => {
          await api<void>(postPath(target.id), { method: "DELETE", auth: true, signal });
          if (!signal.aborted) {
            change({ id: target.id, kind: "delete" });
            setPanel(null);
          }
        });
      }}
    />
  );
}
