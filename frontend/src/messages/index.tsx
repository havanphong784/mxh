import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Icon as SharedIcon } from "../icons";
import { Compose } from "../inbox/compose";
import { readConversations, startDirect, threadHref, unreadCount } from "../inbox/data";
import { inboxRoute } from "../inbox/model";
import { Thread } from "../inbox/thread";
import { Avatar, Pager, Status, Time } from "../inbox/ui";
import { useInboxRevisions, usePages, useResource } from "../inbox/use-inbox";
import type { User } from "../session";
import "./messages.css";

const loadMessageCount = (signal: AbortSignal) => unreadCount("conversations", signal);

export function MessagesPage({ path, user }: { path: string; user: User | null }) {
  if (!user) {
    return (
      <section className="msg-page" lang="vi" aria-labelledby="msg-title">
        <div className="msg-shell msg-panel msg-auth-gate">
          <div className="msg-idle">
            <span className="msg-idle-icon" aria-hidden="true">
              <SharedIcon name="mail" size={28} />
            </span>
            <h1 id="msg-title">Tin nhắn</h1>
            <p>Đăng nhập để xem lịch sử trò chuyện và nhắn tin trực tiếp với mọi người.</p>
            <Button asChild className="button button-primary">
              <a href="/login">Đăng nhập</a>
            </Button>
          </div>
        </div>
      </section>
    );
  }
  return <SignedInMessages key={user.id} path={path} userId={user.id} />;
}

function Count({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="msg-count" role="status" aria-label={`${count} chưa đọc`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}

function SignedInMessages({ path, userId }: { path: string; userId: string }) {
  const route = inboxRoute(path);
  const threadId = route.kind === "thread" ? route.id : undefined;
  const { revisions, invalidate } = useInboxRevisions(threadId);
  const messagesCount = useResource(loadMessageCount, revisions.counts, [
    "unread-messages",
    userId,
  ]);

  const onThreadActivity = useCallback(
    () => invalidate({ messages: true, counts: true }),
    [invalidate],
  );
  const onRefresh = useCallback(
    () => invalidate({ counts: true, messages: true, thread: true }),
    [invalidate],
  );

  const showingDetail = route.kind === "thread" || route.kind === "compose";

  return (
    <section className="msg-page" lang="vi" aria-labelledby="msg-title">
      {messagesCount.failed && (
        <div className="msg-banner-alert" role="alert">
          <p>Không thể cập nhật số tin nhắn chưa đọc.</p>
          <Button type="button" className="button" onClick={() => invalidate({ counts: true })}>
            Thử lại
          </Button>
        </div>
      )}
      <div className={`msg-shell msg-panel${showingDetail ? " has-detail" : ""}`}>
        <ConversationSidebar
          userId={userId}
          active={threadId}
          unreadTotal={messagesCount.value?.count}
          revision={revisions.messages}
          onRefresh={onRefresh}
        />

        <div className="msg-detail-pane">
          {route.kind === "thread" && (
            <Thread
              key={route.id}
              id={route.id}
              userId={userId}
              revision={revisions.thread}
              onActivity={onThreadActivity}
            />
          )}
          {route.kind === "compose" &&
            (route.to ? (
              <DirectStart key={route.to} target={route.to} userId={userId} />
            ) : (
              <Compose key="new" to={null} userId={userId} />
            ))}
          {route.kind === "messages" && (
            <div className="msg-idle">
              <span className="msg-idle-icon" aria-hidden="true">
                <SharedIcon name="message" size={28} />
              </span>
              <h2>Cuộc trò chuyện của bạn</h2>
              <p>
                Chọn một cuộc trò chuyện ở danh sách bên trái hoặc bắt đầu nhắn tin với người mới.
              </p>
              <Button asChild className="button button-primary">
                <a href="/messages?new=1">
                  <SharedIcon name="write" size={17} />
                  <span>Soạn tin nhắn mới</span>
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ConversationSkeleton() {
  return (
    <div className="msg-skeleton" role="status" aria-label="Đang tải cuộc trò chuyện…">
      <span className="sr-only">Đang tải cuộc trò chuyện…</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="msg-skeleton-row" aria-hidden="true">
          <span className="msg-skeleton-avatar" />
          <div className="msg-skeleton-lines">
            <span className="msg-skeleton-line is-name" />
            <span className="msg-skeleton-line is-preview" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ConversationSidebar({
  userId,
  active,
  unreadTotal,
  revision,
  onRefresh,
}: {
  userId: string;
  active?: string;
  unreadTotal?: number;
  revision: number;
  onRefresh: () => void;
}) {
  const conversations = usePages(readConversations, revision);
  const [filterQuery, setFilterQuery] = useState("");
  const items = conversations.page?.items;

  const filteredItems = useMemo(() => {
    if (!items) return undefined;
    const term = filterQuery.trim().toLocaleLowerCase("vi");
    if (!term) return items;
    return items.filter(({ participant, lastMessage }) => {
      const name = (participant.displayName || "").toLocaleLowerCase("vi");
      const username = (participant.username || "").toLocaleLowerCase("vi");
      const body = (lastMessage?.body || "").toLocaleLowerCase("vi");
      return name.includes(term) || username.includes(term) || body.includes(term);
    });
  }, [items, filterQuery]);

  return (
    <aside className="msg-list-pane" aria-labelledby="msg-title">
      <header className="msg-list-head">
        <div className="msg-list-title-wrap">
          <h1 id="msg-title">Tin nhắn</h1>
          <Count count={unreadTotal} />
        </div>
        <div className="msg-list-actions">
          <Button
            type="button"
            className="msg-icon-btn"
            disabled={conversations.busy === "refresh"}
            onClick={onRefresh}
            aria-label="Làm mới tin nhắn"
            title="Làm mới"
          >
            <SharedIcon
              name="refresh"
              size={17}
              className={conversations.busy === "refresh" ? "msg-spin" : undefined}
            />
          </Button>
          <Button asChild className="button button-primary msg-compose-btn">
            <a href="/messages?new=1" title="Soạn tin nhắn mới">
              <SharedIcon name="write" size={16} />
              <span>Soạn</span>
            </a>
          </Button>
        </div>
      </header>

      <div className="msg-search-wrap">
        <div className="msg-search">
          <SharedIcon name="search" size={16} className="msg-search-icon" />
          <Input
            type="search"
            value={filterQuery}
            onChange={(event) => setFilterQuery(event.target.value)}
            placeholder="Lọc cuộc trò chuyện…"
            aria-label="Lọc cuộc trò chuyện"
            maxLength={100}
          />
          {filterQuery && (
            <button
              type="button"
              className="msg-search-clear"
              onClick={() => setFilterQuery("")}
              aria-label="Xóa từ khóa lọc"
            >
              <SharedIcon name="close" size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="msg-list-scroll">
        {!items && !conversations.failure && <ConversationSkeleton />}

        {!items && conversations.failure === "refresh" && (
          <div className="msg-list-empty">
            <p>Không tải được danh sách trò chuyện.</p>
            <Button type="button" className="button" onClick={conversations.reload}>
              Thử lại
            </Button>
          </div>
        )}

        {items?.length === 0 && (
          <div className="msg-list-empty">
            <span className="msg-list-empty-icon" aria-hidden="true">
              <SharedIcon name="message" size={22} />
            </span>
            <p>Chưa có cuộc trò chuyện nào.</p>
            <Button asChild className="button button-primary">
              <a href="/messages?new=1">Bắt đầu trò chuyện</a>
            </Button>
          </div>
        )}

        {items && items.length > 0 && filteredItems?.length === 0 && (
          <div className="msg-list-empty">
            <p>Không tìm thấy cuộc trò chuyện khớp với “{filterQuery.trim()}”.</p>
            <Button type="button" className="button" onClick={() => setFilterQuery("")}>
              Xóa bộ lọc
            </Button>
          </div>
        )}

        {filteredItems && filteredItems.length > 0 && (
          <ul className="msg-list" aria-label="Các cuộc trò chuyện">
            {filteredItems.map(
              ({ id, participant, lastMessage, unreadCount: unread, updatedAt }) => {
                const preview = !lastMessage
                  ? "Chưa có tin nhắn"
                  : lastMessage.deletedAt || lastMessage.body === null
                    ? "Tin nhắn đã xóa"
                    : `${lastMessage.senderId === userId ? "Bạn: " : ""}${lastMessage.body || `Đã gửi ${lastMessage.media?.length ?? 0} ảnh`}`;
                const isActive = active === id;
                return (
                  <li key={id}>
                    <a
                      href={threadHref(id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`msg-row${unread ? " is-unread" : ""}${isActive ? " is-active" : ""}`}
                    >
                      <div className="msg-row-avatar">
                        <Avatar person={participant} />
                      </div>
                      <div className="msg-row-body">
                        <div className="msg-row-top">
                          <strong className="msg-row-name">
                            {participant.displayName || participant.username}
                          </strong>
                          <Time value={lastMessage?.createdAt ?? updatedAt} />
                        </div>
                        <div className="msg-row-bottom">
                          <span className="msg-row-preview">{preview}</span>
                          <Count count={unread} />
                        </div>
                      </div>
                    </a>
                  </li>
                );
              },
            )}
          </ul>
        )}
        <div className="msg-pager-wrap">
          <Pager {...conversations} cursor={conversations.page?.cursor} />
        </div>
      </div>
    </aside>
  );
}

/** Profile message links start a real direct conversation, not a placeholder draft. */
function DirectStart({ target, userId }: { target: string; userId: string }) {
  const [href, setHref] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const link = useRef<HTMLAnchorElement>(null);
  const self = target === userId;

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt explicitly retries creation of the direct conversation.
  useEffect(() => {
    if (self) return;
    const controller = new AbortController();
    void startDirect(target, controller.signal)
      .then((conversation) => {
        if (!controller.signal.aborted) setHref(threadHref(conversation.id));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [target, self, attempt]);

  // Follow the app's normal anchor navigation, retaining a usable fallback link.
  useEffect(() => {
    if (href) link.current?.click();
  }, [href]);

  return (
    <section className="msg-compose-pane" aria-labelledby="msg-direct-title">
      <header className="msg-detail-head">
        <Button asChild className="msg-icon-btn msg-back-btn">
          <a href="/messages" aria-label="Về danh sách trò chuyện">
            <SharedIcon name="back" size={19} />
          </a>
        </Button>
        <div className="msg-detail-head-copy">
          <h2 id="msg-direct-title">Tin nhắn mới</h2>
        </div>
      </header>
      <div className="msg-idle">
        {self ? (
          <Status text="Bạn không thể nhắn tin cho chính mình." />
        ) : failed ? (
          <Status
            text="Không thể mở cuộc trò chuyện. Vui lòng thử lại."
            retry={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          />
        ) : (
          <Status text={href ? "Cuộc trò chuyện đã sẵn sàng." : "Đang mở cuộc trò chuyện…"} />
        )}
        <div className="msg-direct-actions">
          {href && (
            <a ref={link} data-replace="true" className="button button-primary" href={href}>
              Đi đến cuộc trò chuyện
            </a>
          )}
          <Button asChild className="button">
            <a href="/messages?new=1">Chọn người nhận khác</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
