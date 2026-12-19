import { useState } from "react";

export interface AvatarUser {
  displayName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
}

function getInitials(user: AvatarUser | null | undefined, count: 1 | 2): string {
  const name = user?.displayName?.trim() || user?.username?.trim() || "";
  if (!name) return "?";
  if (count === 1) return Array.from(name)[0]?.toLocaleUpperCase("vi") ?? "?";
  const words = name.split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const first = Array.from(words[0])[0] ?? "";
  const last = words.length > 1 ? (Array.from(words.at(-1) ?? "")[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("vi");
}

export function Avatar({
  user,
  className = "shell-avatar",
  initialsCount = 1,
  lazy = false,
}: {
  user: AvatarUser | null | undefined;
  className?: string;
  initialsCount?: 1 | 2;
  lazy?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = user?.avatarUrl ?? null;
  return (
    <span className={className} aria-hidden="true">
      {src && failedUrl !== src ? (
        <img
          src={src}
          alt=""
          loading={lazy ? "lazy" : undefined}
          onError={() => setFailedUrl(src)}
        />
      ) : (
        getInitials(user, initialsCount)
      )}
    </span>
  );
}
