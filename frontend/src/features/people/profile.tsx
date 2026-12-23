import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import type { User } from "@/shared/api/session";
import { playSound } from "@/shared/lib/feedback";
import { ICON_SWAP_TRANSITION } from "@/shared/lib/motion";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icons";
import { UserTimeline } from "../social/index";
import { client } from "./client";
import type { Profile } from "./contracts";
import { afterFollow, bumpTimelineForFollow, messageHref, profileHref } from "./contracts";
import { Avatar, errorText, formatCount, LoadFailure, useResource } from "./shared";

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

export function ProfileView({ username, user }: { username: string; user: User | null }) {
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
            <strong>{formatCount(profile.followersCount)}</strong>
            <span>người theo dõi</span>
          </a>
          <a href={profileHref(profile.username, "following")}>
            <strong>{formatCount(profile.followingCount)}</strong>
            <span>đang theo dõi</span>
          </a>
        </nav>
      </section>
      <UserTimeline username={profile.username} user={user} revision={timelineRevision} />
    </>
  );
}
