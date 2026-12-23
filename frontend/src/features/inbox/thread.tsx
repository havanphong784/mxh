import type { FormEvent } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { playSound } from "@/shared/lib/feedback";
import { Button } from "@/shared/ui/button";
import { Icon as SharedIcon } from "@/shared/ui/icons";
import { markThreadRead, readConversation, readThread, sendMessage } from "./data";
import type { MessageMediaInput } from "./media";
import type { MessageDraft } from "./model";
import { mergeById, messageDraft } from "./model";
import { ThreadHeader, ThreadMessages } from "./thread-messages";
import { ThreadReplyForm } from "./thread-reply-form";
import { Pager, Status } from "./ui";
import { usePages, useResource, useWrite } from "./use-inbox";
import { useMessageMedia } from "./use-message-media";
import { useTyping } from "./use-typing";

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
