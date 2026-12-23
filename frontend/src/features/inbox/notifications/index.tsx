import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { type IconName, Icon as SharedIcon } from "@/shared/ui/icons";
import { Pager, Status } from "../ui";
import { NoticeRow } from "./notice-row";
import { type FilterKey, useNotices } from "./use-notices";
import "./notifications.css";

const filterOptions: Array<{ key: FilterKey; label: string; icon?: IconName }> = [
  { key: "all", label: "Tất cả" },
  { key: "unread", label: "Chưa đọc" },
  { key: "LIKE", label: "Thích", icon: "heart" },
  { key: "REPLY", label: "Trả lời", icon: "reply" },
  { key: "SHARE", label: "Chia sẻ", icon: "repost" },
  { key: "FOLLOW", label: "Theo dõi", icon: "person" },
];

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
  const {
    countResource,
    notices,
    invalidate,
    filter,
    setFilter,
    pendingId,
    actionError,
    announcement,
    items,
    unreadTotal,
    filteredItems,
    grouped,
    mark,
    hasUnreadAction,
  } = useNotices(userId);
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
                  {group.items.map((notice) => (
                    <NoticeRow key={notice.id} notice={notice} pendingId={pendingId} mark={mark} />
                  ))}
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
