import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icons";
import { InfiniteScrollSentinel } from "@/shared/ui/infinite-scroll";
import {
  SearchHeader,
  SearchPanel,
  SearchResultsHeading,
  SearchStateCard,
  searchPostsHref,
} from "../search/ui";
import { client } from "./client";
import type { Connection, PeoplePage, Person } from "./contracts";
import { profileHref, searchProblem, uniquePeople } from "./contracts";
import { Avatar, errorText, formatCount, LoadFailure, useResource } from "./shared";

const connectionLabels = {
  followers: "Người theo dõi",
  following: "Đang theo dõi",
};
function PersonRows({ people }: { people: Person[] }) {
  return (
    <ul className="people-list">
      {people.map((person) => (
        <li key={person.id}>
          <a className="people-person" href={profileHref(person.username)}>
            <Avatar person={person} />
            <div className="people-person-text">
              <strong>{person.displayName}</strong>
              <span className="people-handle">@{person.username}</span>
              {person.bio && <p className="people-bio">{person.bio}</p>}
            </div>
            <Icon name="chevron" size={16} className="people-chevron" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function PeopleSkeleton() {
  return (
    <div className="people-skeleton-list" role="status" aria-label="Đang tải danh sách…">
      <span className="people-sr-only">Đang tải danh sách…</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="people-skeleton-row" aria-hidden="true">
          <span className="people-skeleton-sm-avatar" />
          <div className="people-skeleton-lines">
            <span className="people-skeleton-line is-name" />
            <span className="people-skeleton-line is-sub" />
          </div>
        </div>
      ))}
    </div>
  );
}

function PagedPeople({
  load,
  empty,
  emptyActions,
  embedded = false,
}: {
  load: (cursor: string | null, signal: AbortSignal) => Promise<PeoplePage>;
  empty: string;
  emptyActions?: ReactNode;
  embedded?: boolean;
}) {
  const { value: page, setValue, error, reload } = useResource((signal) => load(null, signal));
  const [moreError, setMoreError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const inFlight = useRef<AbortController | null>(null);
  const restoreEndFocus = useRef(false);
  const endMarker = useRef<HTMLParagraphElement>(null);
  useEffect(() => () => inFlight.current?.abort(), []);
  useEffect(() => {
    // Keep focus in the list when its last “load more” button disappears.
    if (restoreEndFocus.current && !page?.nextCursor && document.activeElement === document.body)
      endMarker.current?.focus();
  }, [page?.nextCursor]);

  async function more(cursor: string) {
    if (inFlight.current) return;
    const controller = new AbortController();
    inFlight.current = controller;
    restoreEndFocus.current = document.activeElement instanceof HTMLButtonElement;
    setLoadingMore(true);
    setMoreError("");
    try {
      const next = await load(cursor, controller.signal);
      if (!controller.signal.aborted) {
        setValue(
          (current) =>
            current && {
              items: uniquePeople(current.items, next.items),
              nextCursor: next.nextCursor === cursor ? null : next.nextCursor,
            },
        );
      }
    } catch (failure) {
      if (!controller.signal.aborted)
        setMoreError(errorText(failure, "Không tải được trang tiếp theo."));
    } finally {
      if (inFlight.current === controller) inFlight.current = null;
      setLoadingMore(false);
    }
  }

  if (error) return <LoadFailure title="Không tải được danh sách" error={error} retry={reload} />;
  if (!page) return <PeopleSkeleton />;
  const nextCursor = page.nextCursor;
  if (page.items.length === 0 && !nextCursor)
    return embedded ? (
      <p className="people-state">{empty}</p>
    ) : (
      <SearchStateCard
        icon="person"
        title={empty}
        description="Thử từ khóa khác hoặc chuyển sang tìm kiếm trong Bài viết."
        actions={emptyActions}
      />
    );
  const content = (
    <>
      <PersonRows people={page.items} />
      {moreError && (
        <p className="people-state people-error" role="alert">
          {moreError}
        </p>
      )}
      {nextCursor ? (
        <div className="people-list-footer">
          <InfiniteScrollSentinel enabled={!loadingMore} onVisible={() => void more(nextCursor)} />
          <Button
            className="button"
            type="button"
            aria-disabled={loadingMore}
            onClick={() => void more(nextCursor)}
          >
            {loadingMore ? "Đang tải…" : moreError ? "Thử tải lại" : "Xem thêm"}
          </Button>
        </div>
      ) : (
        <p className="people-sr-only" role="status" ref={endMarker} tabIndex={-1}>
          Đã hiển thị {formatCount(page.items.length)} người.
        </p>
      )}
    </>
  );
  return embedded ? content : <div className="people-panel">{content}</div>;
}

export function Connections({ username, kind }: { username: string; kind: Connection }) {
  return (
    <section className="people-panel" aria-labelledby="people-list-title">
      <header className="people-section-head people-connections-head">
        <div className="people-connections-top">
          <Button asChild className="button people-icon-action">
            <a href={profileHref(username)} aria-label={`Về hồ sơ @${username}`} title="Về hồ sơ">
              <Icon name="back" size={18} />
            </a>
          </Button>
          <div>
            <h1 id="people-list-title">{connectionLabels[kind]}</h1>
            <p className="people-handle">@{username}</p>
          </div>
        </div>
        <nav className="people-tabs people-pill-tabs" aria-label="Danh sách kết nối">
          {(["followers", "following"] as const).map((item) => (
            <a
              key={item}
              href={profileHref(username, item)}
              aria-current={kind === item ? "page" : undefined}
            >
              {connectionLabels[item]}
            </a>
          ))}
        </nav>
      </header>
      <PagedPeople
        embedded
        load={(cursor, signal) => client.connections(username, kind, cursor, signal)}
        empty={kind === "followers" ? "Chưa có người theo dõi." : "Chưa theo dõi ai."}
      />
    </section>
  );
}

function Suggestions({ signedIn }: { signedIn: boolean }) {
  const { value, error, reload } = useResource(
    (signal) => client.suggestions(signedIn, signal),
    ["suggestions", signedIn],
  );
  if (error) return <LoadFailure title="Không tải được gợi ý" error={error} retry={reload} />;
  if (!value)
    return (
      <div className="people-panel">
        <PeopleSkeleton />
      </div>
    );
  return value.items.length ? (
    <div className="people-panel">
      <PersonRows people={value.items} />
    </div>
  ) : (
    <SearchStateCard
      icon="person"
      title="Chưa có gợi ý mới"
      description="Hãy nhập tên hoặc @username ở ô tìm kiếm để tìm tài khoản."
    />
  );
}

export function Directory({ query, user }: { query: string; user: User | null }) {
  const queryProblem = query ? searchProblem(query) : null;

  let results: ReactNode;
  if (!query) results = <Suggestions signedIn={Boolean(user)} />;
  else if (queryProblem)
    results = (
      <SearchStateCard
        icon="search"
        title="Từ khóa chưa hợp lệ"
        description={queryProblem}
        error
        actions={
          <Button asChild className="button">
            <a href="/people">Xóa tìm kiếm</a>
          </Button>
        }
      />
    );
  else
    results = (
      <PagedPeople
        load={(cursor, signal) => client.search(query, cursor, signal)}
        empty="Không tìm thấy tài khoản phù hợp"
        emptyActions={
          <Button asChild className="button">
            <a href={searchPostsHref(query)}>
              Tìm trong Bài viết <Icon name="arrow" size={16} />
            </a>
          </Button>
        }
      />
    );

  return (
    <section className="people-directory" aria-labelledby="people-directory-title">
      <SearchHeader
        title="Tìm kiếm"
        description="Tìm bài viết và tài khoản trong cộng đồng."
        headingId="people-directory-title"
      />
      <SearchPanel mode="people" query={query} />
      <SearchResultsHeading
        title={query ? `Kết quả cho “${query}”` : "Gợi ý theo dõi"}
        description={
          query
            ? "Đang tìm theo tên hiển thị và @username."
            : "Một số tài khoản bạn có thể quan tâm."
        }
      />
      {results}
    </section>
  );
}
