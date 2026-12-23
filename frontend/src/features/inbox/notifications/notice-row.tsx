import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { EASE_SNAP } from "@/shared/lib/motion";
import { Button } from "@/shared/ui/button";
import { type IconName, Icon as SharedIcon } from "@/shared/ui/icons";
import type { Notice } from "../data";
import { Avatar, Time } from "../ui";

const actionCopy: Record<Notice["type"], string> = {
  LIKE: "đã thích bài viết của bạn",
  REPLY: "đã trả lời bài viết của bạn",
  REPOST: "đã chia sẻ bài viết của bạn",
  QUOTE: "đã trích dẫn bài viết của bạn",
  FOLLOW: "đã theo dõi bạn",
};

const badgeIcon: Record<Notice["type"], { name: IconName; kind: string; label: string }> = {
  LIKE: { name: "heart", kind: "like", label: "Lượt thích" },
  REPLY: { name: "reply", kind: "reply", label: "Trả lời" },
  REPOST: { name: "repost", kind: "repost", label: "Chia sẻ" },
  QUOTE: { name: "quote", kind: "quote", label: "Trích dẫn" },
  FOLLOW: { name: "person", kind: "follow", label: "Theo dõi" },
};

const actorHref = (actor: Notice["actor"]) =>
  actor ? `/profile/${encodeURIComponent(actor.username)}` : undefined;
const postHref = (post: Notice["post"]) =>
  post ? `/posts/${encodeURIComponent(post.id)}` : undefined;

export function NoticeRow({
  notice,
  pendingId,
  mark,
}: {
  notice: Notice;
  pendingId: string | null;
  mark: (id: string) => void;
}) {
  const meta = badgeIcon[notice.type];
  const actorName = notice.actor?.displayName || notice.actor?.username || "Một người dùng";
  const postUrl = postHref(notice.post);
  const profileUrl = actorHref(notice.actor);
  const isMarking = pendingId === notice.id || pendingId === "all";
  return (
    <li className={notice.isRead ? "notif-row" : "notif-row is-unread"}>
      <div className="notif-avatar-wrap">
        {profileUrl ? (
          <a
            href={profileUrl}
            className="notif-avatar-link"
            aria-label={`Trang cá nhân của ${actorName}`}
          >
            <Avatar person={notice.actor} />
          </a>
        ) : (
          <Avatar person={notice.actor} />
        )}
        <span className={`notif-type-badge is-${meta.kind}`} title={meta.label} aria-hidden="true">
          <SharedIcon name={meta.name} size={11} active />
        </span>
      </div>

      <div className="notif-copy">
        <p className="notif-sentence">
          <strong>{profileUrl ? <a href={profileUrl}>{actorName}</a> : actorName}</strong>{" "}
          <span className="notif-verb">{actionCopy[notice.type]}</span>
          <span className="notif-sep" aria-hidden="true">
            ·
          </span>
          <Time value={notice.createdAt} />
        </p>
        {notice.post && postUrl && (
          <a href={postUrl} className="notif-quote">
            <span>{notice.post.content || "Mở bài viết"}</span>
            <SharedIcon name="chevron" size={14} className="notif-quote-arrow" />
          </a>
        )}
      </div>

      <div className="notif-row-side">
        <AnimatePresence initial={false}>
          {!notice.isRead && (
            <m.div
              key="unread-actions"
              className="notif-unread-actions"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: EASE_SNAP }}
            >
              <span className="notif-unread-dot" aria-hidden="true" />
              <Button
                type="button"
                className="notif-mark-btn"
                onClick={() => mark(notice.id)}
                disabled={Boolean(pendingId)}
                aria-label={`Đánh dấu thông báo từ ${actorName} là đã đọc`}
                title="Đánh dấu đã đọc"
              >
                <SharedIcon name="check" size={15} />
                <span>{isMarking ? "…" : "Đã đọc"}</span>
              </Button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}
