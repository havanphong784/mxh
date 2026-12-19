import type { FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Icon as SharedIcon } from "../icons";
import { searchPeople, startDirect, threadHref } from "./data";
import { Avatar, Icon, Pager, Status } from "./ui";
import { usePages, useWrite } from "./use-inbox";

export function Compose({ to, userId }: { to: string | null; userId: string }) {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState<{ query: string; run: number } | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const nextLink = useRef<HTMLAnchorElement>(null);
  const write = useWrite();
  useEffect(() => {
    if (open) nextLink.current?.click();
  }, [open]);

  function start(target: string) {
    if (starting || open || target === userId) return;
    setStarting(target);
    setError("");
    void write(
      (signal) => startDirect(target, signal),
      (conversation) => {
        setOpen(threadHref(conversation.id));
        setStarting(null);
      },
      () => {
        setError("Không thể mở cuộc trò chuyện với người này. Hãy thử lại hoặc chọn người khác.");
        setStarting(null);
      },
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = input.trim();
    if (query.length < 2 || query.length > 100) return;
    setError("");
    setSearch((previous) => ({ query, run: (previous?.run ?? 0) + 1 }));
  }

  return (
    <section className="msg-compose-pane" aria-labelledby="msg-compose-title">
      <header className="msg-detail-head">
        <Button asChild className="msg-icon-btn msg-back-btn">
          <a href="/messages" aria-label="Về danh sách trò chuyện">
            <Icon name="back" />
          </a>
        </Button>
        <div className="msg-detail-head-copy">
          <h2 id="msg-compose-title">Tin nhắn mới</h2>
          <p className="msg-compose-subtitle">Tìm người dùng để bắt đầu trò chuyện trực tiếp.</p>
        </div>
      </header>

      <div className="msg-compose-body">
        {to && (
          <div className="msg-compose-target">
            {to === userId ? (
              <p>Bạn không thể nhắn tin cho chính mình.</p>
            ) : (
              <>
                <p>Mở cuộc trò chuyện với người bạn đã chọn từ trang cá nhân.</p>
                <Button
                  className="button button-primary"
                  type="button"
                  disabled={!!starting || !!open}
                  onClick={() => start(to)}
                >
                  <Icon name="message" /> {starting === to ? "Đang mở…" : "Mở cuộc trò chuyện"}
                </Button>
              </>
            )}
          </div>
        )}

        <form className="msg-compose-search-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="mx-inbox-search">
            Tìm người nhận
          </label>
          <div className="msg-search msg-compose-search">
            <SharedIcon name="search" size={17} className="msg-search-icon" />
            <Input
              id="mx-inbox-search"
              type="search"
              placeholder="Tìm theo tên hiển thị hoặc tên người dùng…"
              value={input}
              maxLength={100}
              onChange={(event) => setInput(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            className="button button-primary"
            disabled={input.trim().length < 2 || !!starting}
          >
            <SharedIcon name="search" size={16} />
            <span>Tìm</span>
          </Button>
        </form>

        {error && (
          <p className="mx-inbox-error" role="alert">
            {error}
          </p>
        )}

        {open && (
          <p className="msg-compose-ready">
            <a ref={nextLink} className="button button-primary" href={open}>
              Đi đến cuộc trò chuyện
            </a>
          </p>
        )}

        {!search && !to && (
          <div className="msg-compose-hint">
            <span className="msg-idle-icon" aria-hidden="true">
              <SharedIcon name="person" size={24} />
            </span>
            <p>Nhập ít nhất 2 ký tự để tìm tài khoản trong MXH.</p>
          </div>
        )}

        {search && (
          <SearchResults
            key={search.run}
            query={search.query}
            userId={userId}
            start={start}
            starting={starting}
            opened={!!open}
          />
        )}
      </div>
    </section>
  );
}

function SearchResults({
  query,
  userId,
  start,
  starting,
  opened,
}: {
  query: string;
  userId: string;
  start: (person: string) => void;
  starting: string | null;
  opened: boolean;
}) {
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) => searchPeople(query, cursor, signal),
    [query],
  );
  const results = usePages(load);
  const people = results.page?.items.filter((person) => person.id !== userId);
  return (
    <div className="msg-search-results">
      {!people && !results.failure && <Status text="Đang tìm người dùng…" />}
      {people?.length === 0 && <Status text="Không tìm thấy người nhận phù hợp." />}
      {people && people.length > 0 && (
        <ul className="msg-list" aria-label="Kết quả tìm người nhận">
          {people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                className="msg-row msg-result-row"
                onClick={() => start(person.id)}
                disabled={!!starting || opened}
              >
                <div className="msg-row-avatar">
                  <Avatar person={person} />
                </div>
                <div className="msg-row-body">
                  <div className="msg-row-top">
                    <strong className="msg-row-name">
                      {person.displayName || person.username}
                    </strong>
                  </div>
                  <div className="msg-row-bottom">
                    <span className="msg-row-preview">@{person.username}</span>
                  </div>
                </div>
                <span className="msg-result-action">
                  {starting === person.id ? "Đang mở…" : <SharedIcon name="message" size={18} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Pager {...results} cursor={results.page?.cursor} />
    </div>
  );
}
