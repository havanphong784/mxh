import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { Button } from "../components/ui/button";
import { Icon } from "../icons";
import { InfiniteScrollSentinel } from "../infinite-scroll";
import { playSound } from "../lib/feedback";
import { ICON_SWAP_TRANSITION } from "../lib/motion";
import {
  SearchHeader,
  SearchPanel,
  SearchResultsHeading,
  SearchStateCard,
  searchPostsHref,
} from "../search/ui";
import type { User } from "../session";
import { UserTimeline } from "../social";
import type { Connection, PeoplePage, Person, Profile } from "./contracts";
import {
  afterFollow,
  bumpTimelineForFollow,
  createPeopleClient,
  messageHref,
  parsePeoplePath,
  profileHref,
  searchProblem,
  uniquePeople,
} from "./contracts";
import { Settings } from "./settings";
import { Avatar, errorText, LoadFailure, useResource } from "./shared";
import "./people.css";

const client = createPeopleClient(api);
const connectionLabels = {
  followers: "Người theo dõi",
  following: "Đang theo dõi",
};
const number = new Intl.NumberFormat("vi-VN");
const joinedDate = new Intl.DateTimeFormat("vi-VN", {
  month: "long",
  year: "numeric",
});

function formatJoined(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return null;
  return `Tham gia ${joinedDate.format(date)}`;
}

function CopyProfileLink({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function copy() {
    const url = new URL(profileHref(username), window.location.origin).toString();
    void navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  return (
    <Button
      type="button"
      className={copied ? "button people-icon-action is-copied" : "button people-icon-action"}
      onClick={copy}
      aria-label={copied ? "Đã sao chép liên kết hồ sơ" : "Sao chép liên kết hồ sơ"}
      title={copied ? "Đã sao chép" : "Sao chép liên kết"}
    >
      <Icon name={copied ? "check" : "link"} size={17} />
    </Button>
  );
}

function ProfileSkeleton() {
  return (
    <section
      className="people-panel people-profile people-profile-skeleton"
      role="status"
      aria-label="Đang tải hồ sơ…"
    >
      <span className="people-sr-only">Đang tải hồ sơ…</span>
      <div className="people-cover" aria-hidden="true" />
      <div className="people-profile-body" aria-hidden="true">
        <div className="people-profile-tools">
          <span className="people-skeleton-avatar" />
          <span className="people-skeleton-btn" />
        </div>
        <span className="people-skeleton-line is-title" />
        <span className="people-skeleton-line is-handle" />
        <span className="people-skeleton-line is-bio" />
      </div>
    </section>
  );
}

function ProfileActions({
  profile,
  user,
  self,
  busy,
  onToggle,
}: {
  profile: Profile;
  user: User | null;
  self: boolean;
  busy: boolean;
  onToggle: (id: string, follow: boolean, wasFollowing: boolean) => void;
}) {
  if (self)
    return (
      <>
        <CopyProfileLink username={profile.username} />
        <Button asChild className="button">
          <a href="/settings">
            <Icon name="pen" size={16} />
            <span>Chỉnh sửa hồ sơ</span>
          </a>
        </Button>
        <Button asChild className="button button-primary">
          <a href="/compose">
            <Icon name="plus" size={16} />
            <span>Viết bài</span>
          </a>
        </Button>
      </>
    );
  if (!user)
    return (
      <>
        <CopyProfileLink username={profile.username} />
        <Button asChild className="button button-primary">
          <a href={`/login?${new URLSearchParams({ next: profileHref(profile.username) })}`}>
            Đăng nhập để theo dõi
          </a>
        </Button>
      </>
    );
  return (
    <>
      <CopyProfileLink username={profile.username} />
      <Button asChild className="button">
        <a href={messageHref(profile.id)}>
          <Icon name="message" size={16} />
          <span>Nhắn tin</span>
        </a>
      </Button>
      <Button
        className={profile.isFollowing ? "button" : "button button-primary"}
        type="button"
        disabled={busy}
        onClick={() => onToggle(profile.id, !profile.isFollowing, profile.isFollowing)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={busy ? "busy" : profile.isFollowing ? "following" : "follow"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={ICON_SWAP_TRANSITION}
          >
            {busy ? "Đang cập nhật…" : profile.isFollowing ? "Bỏ theo dõi" : "Theo dõi"}
          </m.span>
        </AnimatePresence>
      </Button>
    </>
  );
}

function ProfileView({ username, user }: { username: string; user: User | null }) {
  const {
    value: profile,
    setValue,
    error,
    reload,
  } = useResource(
    (signal) => client.profile(username, Boolean(user), signal),
    ["profile", username, Boolean(user)],
  );
  const [busy, setBusy] = useState(false);
  const [followError, setFollowError] = useState("");
  const [notice, setNotice] = useState("");
  const [timelineRevision, setTimelineRevision] = useState(0);
  const followLock = useRef(false);
  if (error) return <LoadFailure title="Không tải được hồ sơ" error={error} retry={reload} />;
  if (!profile) return <ProfileSkeleton />;
  const self = profile.id === user?.id;
  const joinedLabel = formatJoined(profile.createdAt);

  async function toggleFollow(id: string, follow: boolean, wasFollowing: boolean) {
    if (followLock.current) return;
    followLock.current = true;
    setBusy(true);
    setNotice("");
    setFollowError("");
    try {
      const following = await client.setFollowing(id, follow);
      playSound(following ? "follow" : "unlike");
      setValue((current) => (current?.id === id ? afterFollow(current, following) : current));
      setTimelineRevision((current) => bumpTimelineForFollow(current, wasFollowing, following));
      setNotice(following ? "Đã theo dõi." : "Đã bỏ theo dõi.");
    } catch (failure) {
      setFollowError(errorText(failure, "Không cập nhật được lượt theo dõi. Thử lại."));
    } finally {
      followLock.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <section className="people-panel people-profile" aria-labelledby="people-profile-name">
        <div
          className={profile.bannerUrl ? "people-cover has-image" : "people-cover is-placeholder"}
          aria-hidden="true"
        >
          {profile.bannerUrl && <img src={profile.bannerUrl} alt="" />}
        </div>
        <div className="people-profile-body">
          <div className="people-profile-tools">
            <div className="people-avatar-frame">
              <Avatar person={profile} large />
            </div>
            <div className="people-actions">
              <ProfileActions
                profile={profile}
                user={user}
                self={self}
                busy={busy}
                onToggle={toggleFollow}
              />
            </div>
          </div>

          <div className="people-identity">
            <div className="people-name-row">
              <h1 id="people-profile-name">{profile.displayName}</h1>
              {!self && profile.isFollowing && (
                <span className="people-relation-badge">Đang theo dõi</span>
              )}
            </div>
            <div className="people-meta-row">
              <p className="people-handle">@{profile.username}</p>
              {joinedLabel && (
                <p className="people-joined">
                  <Icon name="calendar" size={14} />
                  <span>{joinedLabel}</span>
                </p>
              )}
            </div>
          </div>

          {profile.bio && <p className="people-bio">{profile.bio}</p>}

          {followError && (
            <p className="people-feedback people-error" role="alert">
              {followError}
            </p>
          )}
          <span className="people-sr-only" role="status">
            {notice}
          </span>
        </div>

        <nav className="people-counts" aria-label="Kết nối">
          <a href={profileHref(profile.username, "followers")}>
            <strong>{number.format(profile.followersCount)}</strong>
            <span>người theo dõi</span>
          </a>
          <a href={profileHref(profile.username, "following")}>
            <strong>{number.format(profile.followingCount)}</strong>
            <span>đang theo dõi</span>
          </a>
        </nav>
      </section>
      <UserTimeline username={profile.username} user={user} revision={timelineRevision} />
    </>
  );
}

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
          Đã hiển thị {number.format(page.items.length)} người.
        </p>
      )}
    </>
  );
  return embedded ? content : <div className="people-panel">{content}</div>;
}

function Connections({ username, kind }: { username: string; kind: Connection }) {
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

function Directory({ query, user }: { query: string; user: User | null }) {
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

export function People({
  path,
  user,
  onUser,
}: {
  path: string;
  user: User | null;
  onUser: (user: User | null) => void;
}) {
  const route = parsePeoplePath(path);
  const viewer = user?.id ?? "guest";
  let page: ReactNode;
  if (!route)
    page = (
      <section className="people-panel people-state">
        <h1>Không tìm thấy trang</h1>
        <a href="/people">Tìm người dùng</a>
      </section>
    );
  else if (route.kind === "settings")
    page = user ? (
      <Settings key={viewer} client={client} user={user} onUser={onUser} />
    ) : (
      <section className="people-panel people-state">
        <h1>Cài đặt</h1>
        <p>Đăng nhập để quản lý hồ sơ và tài khoản.</p>
        <Button asChild className="button button-primary">
          <a href="/login?next=%2Fsettings">Đăng nhập</a>
        </Button>
      </section>
    );
  else if (route.kind === "directory")
    page = (
      <Directory key={JSON.stringify([route.query, viewer])} query={route.query} user={user} />
    );
  else if (route.kind === "profile")
    page = (
      <ProfileView
        key={JSON.stringify([route.username, viewer])}
        username={route.username}
        user={user}
      />
    );
  else
    page = (
      <Connections
        key={JSON.stringify([route.username, route.kind])}
        username={route.username}
        kind={route.kind}
      />
    );
  return <div className="people-area">{page}</div>;
}
