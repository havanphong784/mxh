import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { RollingCount } from "@/shared/ui/RollingCount";
import type { ActivePost, Toggle } from "./model";
import { composePath, postPath } from "./model";
import { Icon } from "./ui";

const countFormat = new Intl.NumberFormat("vi-VN", { notation: "compact" });
const login = "/login";
const labels: Record<Toggle, [string, string]> = {
  like: ["Thích", "Bỏ thích"],
  repost: ["Đăng lại", "Bỏ đăng lại"],
  bookmark: ["Lưu bài", "Bỏ lưu bài"],
};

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

export function PostActions({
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
