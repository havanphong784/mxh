import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { type IconName, Icon as SharedIcon } from "../icons";
import type { Notice } from "../inbox/data";
import { markAllNoticesRead, markNoticeRead, readNotices, unreadCount } from "../inbox/data";
import { Avatar, Pager, Status, Time } from "../inbox/ui";
import { useInboxRevisions, usePages, useResource, useWrite } from "../inbox/use-inbox";
import { EASE_SNAP } from "../lib/motion";
import type { User } from "../session";
import { useInboxStore } from "../stores/inbox.store";
import "./notifications.css";

type FilterKey = "all" | "unread" | "LIKE" | "REPLY" | "SHARE" | "FOLLOW";

const filterOptions: Array<{ key: FilterKey; label: string; icon?: IconName }> = [
  { key: "all", label: "Tất cả" },
  { key: "unread", label: "Chưa đọc" },
  { key: "LIKE", label: "Thích", icon: "heart" },
  { key: "REPLY", label: "Trả lời", icon: "reply" },
  { key: "SHARE", label: "Chia sẻ", icon: "repost" },
  { key: "FOLLOW", label: "Theo dõi", icon: "person" },
];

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

const loadNoticeCount = (signal: AbortSignal) => unreadCount("notifications", signal);

function dayBucket(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "Trước đó";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfItem) / 86_400_000);
  if (diffDays <= 0) return "Hôm nay";
  if (diffDays === 1) return "Hôm qua";
  return "Trước đó";
}

function matchesFilter(notice: Notice, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "unread") return !notice.isRead;
  if (filter === "SHARE") return notice.type === "REPOST" || notice.type === "QUOTE";
  return notice.type === filter;
}

export function NotificationsPage({ user }: { user: User | null }) {
  if (!user) {
    return (
      <section className="notif-page" lang="vi" aria-labelledby="notif-title">
        <header className="notif-header">
          <div className="notif-heading-group">
            <h1 id="notif-title">Thông báo</h1>
            <p className="notif-subtitle">Theo dõi tương tác và lượt theo dõi mới của bạn.</p>
          </div>
        </header>
        <div className="notif-panel notif-empty">
          <span className="notif-empty-icon" aria-hidden="true">
            <SharedIcon name="bell" size={26} />
          </span>
          <h2>Đăng nhập để xem thông báo</h2>
          <p>Bạn sẽ thấy lượt thích, trả lời, chia sẻ và người theo dõi mới tại đây.</p>
          <Button asChild className="button button-primary">
            <a href="/login">Đăng nhập</a>
          </Button>
        </div>
      </section>
    );
  }
  return <SignedInNotifications key={user.id} userId={user.id} />;
}

function NotificationsSkeleton() {
  return (
    <div className="notif-skeleton" role="status" aria-label="Đang tải thông báo…">
      <span className="sr-only">Đang tải thông báo…</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="notif-skeleton-row" aria-hidden="true">
          <span className="notif-skeleton-avatar" />
          <div className="notif-skeleton-lines">
            <span className="notif-skeleton-line is-wide" />
            <span className="notif-skeleton-line is-short" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SignedInNotifications({ userId }: { userId: string }) {
  const { revisions, invalidate } = useInboxRevisions();
  const countResource = useResource(loadNoticeCount, revisions.counts, ["unread-notices", userId]);
  const notices = usePages(readNotices, revisions.notifications);
  const write = useWrite();
  const setBellCount = useInboxStore((state) => state.setCount);

  const [filter, setFilter] = useState<FilterKey>("all");
  const [pendingId, setPendingId] = useState<string | "all" | null>(null);
  const [actionError, setActionError] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const items = notices.page?.items;
  const loadedUnread = useMemo(
    () => (items ? items.filter((item) => !item.isRead).length : 0),
    [items],
  );
  const unreadTotal = countResource.value?.count ?? loadedUnread;

  const filteredItems = useMemo(
    () => (items ? items.filter((item) => matchesFilter(item, filter)) : undefined),
    [items, filter],
  );

  const grouped = useMemo(() => {
    if (!filteredItems?.length) return [];
    const order: string[] = [];
    const map = new Map<string, Notice[]>();
    for (const notice of filteredItems) {
      const bucket = dayBucket(notice.createdAt);
      const list = map.get(bucket);
      if (list) list.push(notice);
      else {
        order.push(bucket);
        map.set(bucket, [notice]);
      }
    }
    return order.map((label) => ({ label, items: map.get(label) ?? [] }));
  }, [filteredItems]);

  const mark = useCallback(
    (id?: string) => {
      if (pendingId) return;
      const target = id ? items?.find((item) => item.id === id) : undefined;
      const wasUnread = id ? Boolean(target && !target.isRead) : unreadTotal > 0;
      setPendingId(id ?? "all");
      setActionError(false);
      setAnnouncement("");
      void write<{ success: boolean }>(
        (signal) => (id ? markNoticeRead(id, signal) : markAllNoticesRead(signal)),
        (result) => {
          setPendingId(null);
          if (!result.success) {
            setActionError(true);
            return;
          }
          notices.update((current) =>
            current.map((notice) =>
              !id || notice.id === id ? { ...notice, isRead: true } : notice,
            ),
          );
          if (id) {
            if (wasUnread) {
              const latest = useInboxStore.getState().counts.bell;
              setBellCount("bell", Math.max(0, latest - 1));
            }
            setAnnouncement("Đã đánh dấu thông báo là đã đọc.");
          } else {
            setBellCount("bell", 0);
            setAnnouncement("Đã đánh dấu tất cả thông báo là đã đọc.");
          }
          invalidate({ notifications: true, counts: true });
        },
        () => {
          setActionError(true);
          setPendingId(null);
        },
      );
    },
    [pendingId, items, unreadTotal, write, notices, setBellCount, invalidate],
  );

  const hasUnreadAction = unreadTotal > 0 || loadedUnread > 0;

  return (
    <section className="notif-page" lang="vi" aria-labelledby="notif-title">
      <header className="notif-header">
        <div className="notif-heading-group">
          <div className="notif-title-row">
            <h1 id="notif-title">Thông báo</h1>
            {items && (
              <span
                className={
                  unreadTotal > 0 ? "notif-unread-summary is-active" : "notif-unread-summary"
                }
                role="status"
              >
                {unreadTotal > 0
                  ? `${unreadTotal > 99 ? "99+" : unreadTotal} chưa đọc`
                  : "Đã đọc hết"}
              </span>
            )}
          </div>
          <p className="notif-subtitle">
            Cập nhật lượt thích, trả lời, chia sẻ và người theo dõi mới.
          </p>
        </div>

        <div className="notif-header-actions">
          <Button
            type="button"
            className="button notif-refresh-btn"
            disabled={notices.busy === "refresh"}
            onClick={() => invalidate({ counts: true, notifications: true })}
            aria-label="Làm mới thông báo"
            title="Làm mới"
          >
            <SharedIcon
              name="refresh"
              size={17}
              className={notices.busy === "refresh" ? "notif-spin" : undefined}
            />
            <span>Làm mới</span>
          </Button>
          <Button
            type="button"
            className={hasUnreadAction ? "button button-primary" : "button"}
            onClick={() => mark()}
            disabled={Boolean(pendingId) || !hasUnreadAction}
          >
            <SharedIcon name="check" size={17} />
            <span>{pendingId === "all" ? "Đang xử lý…" : "Đọc tất cả"}</span>
          </Button>
        </div>
      </header>

      <div className="notif-filter-track" role="tablist" aria-label="Lọc thông báo">
        {filterOptions.map((option) => {
          const active = filter === option.key;
          const badge =
            option.key === "unread" && unreadTotal > 0
              ? unreadTotal
              : option.key === "all" && items?.length
                ? items.length
                : 0;
          return (
            <button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? "notif-filter-tab is-active" : "notif-filter-tab"}
              onClick={() => setFilter(option.key)}
            >
              {option.icon && <SharedIcon name={option.icon} size={15} active={active} />}
              <span>{option.label}</span>
              {badge > 0 && <span className="notif-tab-count">{badge > 99 ? "99+" : badge}</span>}
            </button>
          );
        })}
      </div>

      <span className="sr-only" role="status">
        {announcement}
      </span>

      {(countResource.failed || actionError) && (
        <div className="notif-alert" role="alert">
          <p>
            {actionError
              ? "Không thể đánh dấu thông báo đã đọc. Vui lòng thử lại."
              : "Không thể cập nhật số thông báo chưa đọc."}
          </p>
          {countResource.failed && !actionError && (
            <Button type="button" className="button" onClick={() => invalidate({ counts: true })}>
              Thử lại
            </Button>
          )}
        </div>
      )}

      <div className="notif-panel">
        {!items && !notices.failure && <NotificationsSkeleton />}

        {!items && notices.failure === "refresh" && (
          <div className="notif-empty">
            <span className="notif-empty-icon is-error" aria-hidden="true">
              <SharedIcon name="bell" size={24} />
            </span>
            <h2>Không tải được thông báo</h2>
            <p>Hãy kiểm tra kết nối mạng và thử tải lại danh sách.</p>
            <Button type="button" className="button button-primary" onClick={notices.reload}>
              Thử lại
            </Button>
          </div>
        )}

        {items?.length === 0 && (
          <div className="notif-empty">
            <span className="notif-empty-icon" aria-hidden="true">
              <SharedIcon name="bell" size={26} />
            </span>
            <h2>Chưa có thông báo nào</h2>
            <p>
              Khi có người thích, trả lời, chia sẻ bài viết hoặc theo dõi bạn, thông báo sẽ xuất
              hiện tại đây.
            </p>
            <Button asChild className="button">
              <a href="/explore">Khám phá bài viết</a>
            </Button>
          </div>
        )}

        {items && items.length > 0 && filteredItems?.length === 0 && (
          <div className="notif-empty">
            <span className="notif-empty-icon" aria-hidden="true">
              <SharedIcon name="check" size={24} />
            </span>
            <h2>
              {filter === "unread"
                ? "Bạn đã đọc hết thông báo đã tải"
                : "Không có thông báo phù hợp"}
            </h2>
            <p>
              {notices.page?.cursor
                ? "Bạn có thể chuyển về Tất cả hoặc tải thêm các thông báo cũ hơn."
                : "Thử chọn mục khác để xem các hoạt động trước đây."}
            </p>
            <div className="notif-empty-actions">
              <Button type="button" className="button" onClick={() => setFilter("all")}>
                Xem tất cả
              </Button>
              {notices.page?.cursor && (
                <Button
                  type="button"
                  className="button button-primary"
                  disabled={Boolean(notices.busy)}
                  onClick={notices.more}
                >
                  {notices.busy === "more" ? "Đang tải…" : "Tải thêm"}
                </Button>
              )}
            </div>
          </div>
        )}

        {grouped.length > 0 && (
          <div className="notif-groups">
            {grouped.map((group) => (
              <section key={group.label} className="notif-group" aria-label={group.label}>
                <h2 className="notif-group-label">{group.label}</h2>
                <ul className="notif-list" aria-label={`Thông báo ${group.label.toLowerCase()}`}>
                  {group.items.map((notice) => {
                    const meta = badgeIcon[notice.type];
                    const actorName =
                      notice.actor?.displayName || notice.actor?.username || "Một người dùng";
                    const postUrl = postHref(notice.post);
                    const profileUrl = actorHref(notice.actor);
                    const isMarking = pendingId === notice.id || pendingId === "all";
                    return (
                      <li
                        key={notice.id}
                        className={notice.isRead ? "notif-row" : "notif-row is-unread"}
                      >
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
                          <span
                            className={`notif-type-badge is-${meta.kind}`}
                            title={meta.label}
                            aria-hidden="true"
                          >
                            <SharedIcon name={meta.name} size={11} active />
                          </span>
                        </div>

                        <div className="notif-copy">
                          <p className="notif-sentence">
                            <strong>
                              {profileUrl ? <a href={profileUrl}>{actorName}</a> : actorName}
                            </strong>{" "}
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
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        {items && items.length > 0 && (
          <div className="notif-pager-wrap">
            <Pager {...notices} cursor={notices.page?.cursor} />
          </div>
        )}
        {!items && notices.failure === "more" && (
          <Status text="Không thể tải thêm thông báo." retry={notices.more} />
        )}
      </div>
    </section>
  );
}
