import { Avatar as SharedAvatar } from "./components/ui/Avatar";
import type { User } from "./session";

export { Icon } from "./icons";

export function Logo() {
  return (
    <a href="/" className="brand" aria-label="MXH, trang chủ">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="36" height="36" fill="none" aria-hidden="true">
          <rect width="36" height="36" rx="11" fill="transparent" />
          <path
            d="M9 24V12l9 8 9-8v12M13 12l5 4 5-4"
            stroke="var(--color-accent-ink)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        MXH<span className="brand-dot">.</span>
      </span>
    </a>
  );
}

export function Avatar({ user }: { user: Pick<User, "displayName" | "avatarUrl"> }) {
  return <SharedAvatar user={user} className="shell-avatar" initialsCount={2} />;
}
