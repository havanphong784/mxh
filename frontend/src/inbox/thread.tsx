import type { FormEvent } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Icon as SharedIcon } from "../icons";
import { playSound } from "../lib/feedback";
import { LinkedText, LinkPreview } from "../links/preview";
import type { Conversation, Message } from "./data";
import { markThreadRead, readConversation, readThread, sendMessage } from "./data";
import type { MessageMediaInput } from "./media";
import { MessageAttachmentPreview, MessageMedia } from "./message-media";
import type { MessageDraft } from "./model";
import { mergeById, messageDraft } from "./model";
import { Avatar, Icon, Pager, Status, Time } from "./ui";
import { usePages, useResource, useWrite } from "./use-inbox";
import { useMessageMedia } from "./use-message-media";
import { useTyping } from "./use-typing";

type Peer = Conversation["participant"];
type MessageAttachments = ReturnType<typeof useMessageMedia>;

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

function ThreadHeader({ peer, isPeerTyping }: { peer?: Peer; isPeerTyping: boolean }) {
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

function ThreadMessages({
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

function ThreadReplyForm({
  draft,
  setDraft,
  typing,
  attachments,
  sending,
  sendFailed,
  sendError,
  submit,
  onDraftChange,
}: {
  draft: string;
  setDraft: (value: string) => void;
  typing: ReturnType<typeof useTyping>;
  attachments: MessageAttachments;
  sending: boolean;
  sendFailed: boolean;
  sendError: string;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  onDraftChange: () => void;
}) {
  const canSend =
    !sending && !attachments.busy && (Boolean(draft.trim()) || attachments.items.length > 0);
  const pickerDisabled = sending || attachments.busy || attachments.items.length >= 5;
  return (
    <form className="mx-inbox-form mx-inbox-reply" onSubmit={submit}>
      <div className="mx-message-attachments">
        {attachments.items.map((item, index) => (
          <div key={item.id} className={`msg-att-chip is-${item.state}`}>
            <MessageAttachmentPreview file={item.file} alt={`Ảnh chờ gửi ${index + 1}`} />
            <Button
              className="msg-att-remove"
              type="button"
              aria-label={`Bỏ ảnh ${index + 1}`}
              disabled={sending}
              onClick={() => attachments.remove(item.id)}
            >
              <SharedIcon name="close" size={16} />
            </Button>
            {item.state === "uploading" && (
              <progress
                className="msg-att-progress"
                max={100}
                value={item.progress}
                aria-label={`Đang tải ảnh ${index + 1}`}
              />
            )}
            {item.state === "ready" && <span className="msg-att-ready">Đã tải lên</span>}
            {item.state === "error" && (
              <Button
                className="msg-att-retry"
                type="button"
                disabled={sending || attachments.busy}
                onClick={() => void attachments.retry(item.id)}
              >
                Thử lại ảnh {index + 1}
              </Button>
            )}
          </div>
        ))}
      </div>

      {attachments.error && (
        <p role="alert" className="mx-inbox-error">
          {attachments.error}
        </p>
      )}

      <LinkPreview text={draft} />

      <div className="msg-composer-dock">
        <label
          className={`mx-message-picker msg-picker-btn${pickerDisabled ? " is-disabled" : ""}`}
          htmlFor="mx-message-attachments"
          title="Thêm ảnh (tối đa 5 ảnh)"
        >
          <SharedIcon name="image" size={19} />
          <span className="sr-only">Thêm ảnh</span>
          {attachments.items.length > 0 && (
            <span className="msg-picker-count" aria-hidden="true">
              {attachments.items.length}
            </span>
          )}
          <Input
            id="mx-message-attachments"
            aria-label="Thêm ảnh"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={pickerDisabled}
            onChange={(event) => {
              attachments.add(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </label>

        <label className="sr-only" htmlFor="mx-inbox-draft">
          Tin nhắn
        </label>
        <Textarea
          id="mx-inbox-draft"
          className="msg-draft-input"
          placeholder="Viết tin nhắn…"
          rows={1}
          maxLength={2000}
          value={draft}
          readOnly={sending}
          onChange={(event) => {
            setDraft(event.target.value);
            typing.changed(event.target.value);
            onDraftChange();
          }}
        />

        <Button
          type="submit"
          className="button button-primary msg-send-btn"
          aria-label={sending ? "Đang gửi…" : "Gửi"}
          disabled={!canSend}
        >
          <SharedIcon name="send" size={17} />
          <span>{sending ? "Đang gửi…" : "Gửi"}</span>
        </Button>
      </div>

      {sendFailed && (
        <p className="mx-inbox-error" role="alert">
          Không thể gửi tin nhắn. {sendError && `${sendError} `}Nội dung và ảnh vẫn được giữ; hãy
          thử gửi lại.
        </p>
      )}
    </form>
  );
}

export function Thread({
  id,
  userId,
  revision,
  onActivity,
}: {
  id: string;
  userId: string;
  revision: number;
  onActivity: () => void;
}) {
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) => readThread(id, cursor, signal),
    [id],
  );
  const loadConversation = useCallback((signal: AbortSignal) => readConversation(id, signal), [id]);
  const history = usePages(load, revision, true);
  const conversation = useResource(loadConversation, revision, ["conversation", userId, id]);
  const draftKey = `mxh:draft:message:${userId}:${id}`;
  const [draft, setDraft] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? "";
    } catch {
      return "";
    }
  });
  const attachments = useMessageMedia(id);
  const sendingLock = useRef(false);
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [sendError, setSendError] = useState("");
  const pendingDraft = useRef<MessageDraft | null>(null);
  const write = useWrite();
  const read = useWrite();
  const log = useRef<HTMLDivElement>(null);
  const offset = useRef<{ height: number; top: number } | null>(null);
  const [atEnd, setAtEnd] = useState(true);
  const [visible, setVisible] = useState(() => document.visibilityState !== "hidden");
  const [lastRead, setLastRead] = useState<string | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  const seenIds = useRef<Set<string> | null>(null);
  const [messageFx, setMessageFx] = useState<Record<string, "send" | "receive">>({});
  const messages = history.page?.items;
  const peer = conversation.value?.participant;
  const typing = useTyping(id, userId, peer?.id);

  useEffect(() => {
    if (!messages) return;
    if (!seenIds.current) {
      seenIds.current = new Set(messages.map((item) => item.id));
      return;
    }
    const newlyReceived: string[] = [];
    for (const item of messages) {
      if (seenIds.current.has(item.id)) continue;
      seenIds.current.add(item.id);
      if (item.senderId !== userId && !item.deletedAt) {
        newlyReceived.push(item.id);
      }
    }
    if (newlyReceived.length > 0) {
      playSound("message-receive");
      setMessageFx((current) => {
        const next = { ...current };
        for (const msgId of newlyReceived) next[msgId] = "receive";
        return next;
      });
    }
  }, [messages, userId]);
  // The read endpoint marks through server time; only call it when the newest
  // loaded message is visible and the document is not in a background tab.
  const latest = messages?.at(-1);
  const readKey =
    latest && (latest.senderId !== userId || !!conversation.value?.unreadCount)
      ? latest.id
      : undefined;

  useEffect(() => {
    try {
      if (draft) sessionStorage.setItem(draftKey, draft);
      else sessionStorage.removeItem(draftKey);
    } catch {
      // Draft persistence is best effort when browser storage is unavailable.
    }
  }, [draftKey, draft]);

  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (
      !atEnd ||
      !visible ||
      !readKey ||
      lastRead === readKey ||
      readFailed ||
      history.busy ||
      history.failure
    )
      return;
    void read(
      (signal) => markThreadRead(id, signal),
      () => {
        setLastRead(readKey);
        onActivity();
      },
      () => setReadFailed(true),
    );
  }, [
    id,
    atEnd,
    visible,
    readKey,
    lastRead,
    readFailed,
    history.busy,
    history.failure,
    onActivity,
    read,
  ]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: message changes trigger scroll restoration after the DOM renders the new history.
  useLayoutEffect(() => {
    const element = log.current;
    if (!element) return;
    if (offset.current) {
      const { height, top } = offset.current;
      element.scrollTop = top + element.scrollHeight - height;
      offset.current = null;
    } else if (atEnd) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, atEnd]);

  // Metadata and preview images can grow a message after history has rendered.
  // Follow that growth only while the reader is already at the newest message.
  useEffect(() => {
    const element = log.current;
    const content = element?.querySelector(".msg-log-content");
    if (
      !messages?.length ||
      !atEnd ||
      !element ||
      !content ||
      typeof ResizeObserver === "undefined"
    )
      return;
    const observer = new ResizeObserver(() => {
      if (!offset.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [messages, atEnd]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingLock.current || attachments.busy || (!draft.trim() && !attachments.items.length))
      return;
    typing.stop();
    sendingLock.current = true;
    setSending(true);
    setSendFailed(false);
    setSendError("");
    let media: MessageMediaInput[];
    try {
      media = await attachments.uploadAll();
    } catch {
      sendingLock.current = false;
      setSending(false);
      setSendFailed(true);
      return;
    }
    const request = messageDraft(
      draft,
      pendingDraft.current,
      () => {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
      },
      media,
    );
    if (!request) {
      sendingLock.current = false;
      setSending(false);
      return;
    }
    pendingDraft.current = request;
    void write(
      (signal) => sendMessage(id, request, signal),
      (message) => {
        pendingDraft.current = null;
        offset.current = null;
        setAtEnd(true);
        seenIds.current?.add(message.id);
        setMessageFx((current) => ({ ...current, [message.id]: "send" }));
        playSound("message-send");
        history.update((items) =>
          items.some((item) => item.id === message.id) ? items : mergeById(items, [message]),
        );
        history.reload();
        setDraft("");
        attachments.clear();
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          // Ignore unavailable storage after a successful message.
        }
        sendingLock.current = false;
        setSending(false);
        onActivity();
      },
      (error) => {
        sendingLock.current = false;
        setSending(false);
        setSendFailed(true);
        setSendError(error instanceof Error ? error.message : "");
      },
    );
  }

  function loadOlder() {
    if (log.current)
      offset.current = {
        height: log.current.scrollHeight,
        top: log.current.scrollTop,
      };
    history.more();
  }

  return (
    <section className="msg-thread" aria-label="Cuộc trò chuyện">
      <ThreadHeader peer={peer} isPeerTyping={typing.isPeerTyping} />
      {conversation.failed && (
        <div className="msg-inline-alert">
          <Status text="Không thể tải thông tin cuộc trò chuyện." retry={conversation.reload} />
        </div>
      )}
      <div className="msg-log-stage">
        <div
          ref={log}
          className="mx-inbox-log"
          onScroll={(event) => {
            const element = event.currentTarget;
            setAtEnd(element.scrollHeight - element.scrollTop - element.clientHeight < 48);
          }}
        >
          <Pager
            {...history}
            cursor={history.page?.cursor}
            more={loadOlder}
            label="Tải tin nhắn cũ hơn"
            root={log.current}
            rootMargin="320px 0px 0px 0px"
          />
          {!messages && !history.failure && (
            <div className="msg-log-empty">
              <Status text="Đang tải tin nhắn…" />
            </div>
          )}
          {messages?.length === 0 && (
            <div className="msg-log-empty">
              <span className="msg-idle-icon" aria-hidden="true">
                <SharedIcon name="message" size={24} />
              </span>
              <p>Chưa có tin nhắn. Hãy gửi lời chào!</p>
            </div>
          )}
          {messages && messages.length > 0 && (
            <ThreadMessages messages={messages} userId={userId} peer={peer} messageFx={messageFx} />
          )}
        </div>
        {!atEnd && (
          <Button
            className="button msg-jump-latest"
            type="button"
            onClick={() => {
              if (log.current) log.current.scrollTop = log.current.scrollHeight;
              setAtEnd(true);
            }}
          >
            Đến tin nhắn mới nhất
          </Button>
        )}
      </div>
      {readFailed && (
        <div className="msg-inline-alert">
          <Status text="Không thể đánh dấu đã đọc." retry={() => setReadFailed(false)} />
        </div>
      )}
      {history.page && peer && (
        <ThreadReplyForm
          draft={draft}
          setDraft={setDraft}
          typing={typing}
          attachments={attachments}
          sending={sending}
          sendFailed={sendFailed}
          sendError={sendError}
          submit={submit}
          onDraftChange={() => setSendFailed(false)}
        />
      )}
    </section>
  );
}
