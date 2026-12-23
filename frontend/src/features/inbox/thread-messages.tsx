import { Button } from "@/shared/ui/button";
import { Icon as SharedIcon } from "@/shared/ui/icons";
import { LinkedText, LinkPreview } from "../links/preview";
import type { Conversation, Message } from "./data";
import { MessageMedia } from "./message-media";
import { Avatar, Icon, Time } from "./ui";

type Peer = Conversation["participant"];
const dayFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function dayKey(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfItem) / 86_400_000);
  if (diffDays === 0) return "Hôm nay";
  if (diffDays === 1) return "Hôm qua";
  return dayFormatter.format(date);
}

function isGroupedWith(prev: Message | undefined, current: Message): boolean {
  if (!prev) return false;
  if (prev.senderId !== current.senderId) return false;
  if (dayKey(prev.createdAt) !== dayKey(current.createdAt)) return false;
  const diff = new Date(current.createdAt).getTime() - new Date(prev.createdAt).getTime();
  return diff >= 0 && diff < 5 * 60_000;
}

export function ThreadHeader({ peer, isPeerTyping }: { peer?: Peer; isPeerTyping: boolean }) {
  const profileUrl = peer ? `/profile/${encodeURIComponent(peer.username)}` : undefined;
  const displayName = peer?.displayName || peer?.username || "Cuộc trò chuyện";
  return (
    <header className="msg-detail-head msg-thread-head">
      <Button asChild className="msg-icon-btn msg-back-btn">
        <a href="/messages" aria-label="Về danh sách trò chuyện">
          <Icon name="back" />
        </a>
      </Button>
      {peer &&
        (profileUrl ? (
          <a
            href={profileUrl}
            className="msg-peer-avatar-link"
            aria-label={`Trang cá nhân của ${displayName}`}
          >
            <Avatar person={peer} />
          </a>
        ) : (
          <Avatar person={peer} />
        ))}
      <div className="msg-detail-head-copy">
        <h2>{profileUrl ? <a href={profileUrl}>{displayName}</a> : displayName}</h2>
        {peer && (
          <div className="msg-typing-row">
            <p className="mx-inbox-typing" aria-live="polite">
              {isPeerTyping ? `${displayName} đang nhập…` : `@${peer.username}`}
            </p>
            {isPeerTyping && (
              <span className="msg-typing-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </div>
        )}
      </div>
      {peer && profileUrl && (
        <Button asChild className="msg-icon-btn msg-profile-btn">
          <a href={profileUrl} aria-label={`Xem hồ sơ của ${displayName}`} title="Xem hồ sơ">
            <SharedIcon name="person" size={18} />
          </a>
        </Button>
      )}
    </header>
  );
}

function groupMessagesByDay(messages: Message[]) {
  const groups: Array<{ key: string; label: string; items: Message[] }> = [];
  for (const message of messages) {
    const key = dayKey(message.createdAt) || "unknown";
    const last = groups.at(-1);
    if (last && last.key === key) {
      last.items.push(message);
    } else {
      groups.push({ key, label: dayLabel(message.createdAt), items: [message] });
    }
  }
  return groups;
}

export function ThreadMessages({
  messages,
  userId,
  peer,
  messageFx,
}: {
  messages: Message[];
  userId: string;
  peer?: Peer;
  messageFx: Record<string, "send" | "receive">;
}) {
  const groups = groupMessagesByDay(messages);
  return (
    <div className="msg-log-content">
      {groups.map((group) => (
        <div key={group.key} className="msg-day-group">
          {group.label && (
            <div className="msg-day-divider">
              <span>{group.label}</span>
            </div>
          )}
          <ol className="mx-inbox-bubbles" aria-label="Tin nhắn">
            {group.items.map((message, index) => {
              const prev = group.items[index - 1];
              const next = group.items[index + 1];
              const groupedPrev = isGroupedWith(prev, message);
              const groupedNext = next ? isGroupedWith(message, next) : false;
              const isMine = message.senderId === userId;
              const isDeleted = Boolean(message.deletedAt || message.body === null);
              const hasMediaOnly =
                !isDeleted && !message.body?.trim() && Boolean(message.media?.length);
              const fx = messageFx[message.id];
              const classes = [
                isMine ? "is-mine" : "is-peer",
                groupedPrev ? "is-grouped-prev" : "",
                groupedNext ? "is-grouped-next" : "",
                isDeleted ? "is-deleted" : "",
                hasMediaOnly ? "is-media-only" : "",
                fx === "send" ? "fx-msg-send" : "",
                fx === "receive" ? "fx-msg-receive" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <li key={message.id} className={classes}>
                  <span className="sr-only">
                    {isMine ? "Bạn: " : `${peer?.displayName || "Người nhận"}: `}
                  </span>
                  {!hasMediaOnly && (
                    <p>
                      {isDeleted ? (
                        <em>Tin nhắn đã xóa</em>
                      ) : (
                        <LinkedText text={message.body ?? ""} />
                      )}
                    </p>
                  )}
                  {!message.deletedAt && <LinkPreview text={message.body ?? ""} />}
                  {!message.deletedAt && <MessageMedia items={message.media ?? []} />}
                  {!groupedNext && <Time value={message.createdAt} />}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
