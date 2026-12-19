import type { ReactNode } from "react";
import { Avatar as SharedAvatar } from "../components/ui/Avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Icon as SharedIcon } from "../icons";
import type { Author, Media, Visibility } from "./model";
import { VISIBILITIES } from "./model";

export function Icon({ name, active = false }: { name: string; active?: boolean }) {
  return <SharedIcon name={name} size={20} active={active} />;
}

export function Avatar({ user }: { user: Author }) {
  return <SharedAvatar user={user} className="social-avatar" initialsCount={1} lazy />;
}

export function VisibilityPicker({
  value,
  onChange,
  disabled,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
  disabled?: boolean;
}) {
  return (
    <label className="social-visibility" htmlFor="social-visibility-select">
      <span>Ai có thể xem?</span>
      <Select value={value} onValueChange={(next) => onChange(next as Visibility)}>
        <SelectTrigger
          id="social-visibility-select"
          className="social-visibility-select"
          disabled={disabled}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(VISIBILITIES).map(([visibility, label]) => (
            <SelectItem key={visibility} value={visibility}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}

export function Message({
  title,
  children,
  action,
  error = false,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  error?: boolean;
}) {
  return (
    <div className={`social-state${error ? " social-state-error" : ""}`}>
      <div role={error ? "alert" : "status"}>
        <strong>{title}</strong>
        {children && <p>{children}</p>}
      </div>
      {action && <div className="social-state-actions">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Đang tải bài viết…" }: { label?: string }) {
  return (
    <p className="social-loading" role="status">
      <span aria-hidden="true" />
      {label}
    </p>
  );
}

export function MediaView({ media, priority = false }: { media: Media[]; priority?: boolean }) {
  if (!media.length) return null;
  return (
    <div className="social-media" data-multiple={media.length > 1}>
      {[...media]
        .sort((a, b) => a.order - b.order)
        .map((item, index) => {
          const label = `${item.type === "IMAGE" ? "Ảnh" : item.type === "AUDIO" ? "Âm thanh" : "Video"} đính kèm ${index + 1}`;
          if (item.type === "AUDIO")
            return (
              // biome-ignore lint/a11y/useMediaCaption: User-uploaded audio has no supplied caption track; the player retains its accessible label.
              <audio key={item.id} controls preload="none" aria-label={label} src={item.url} />
            );
          if (item.type === "VIDEO")
            return (
              // biome-ignore lint/a11y/useMediaCaption: User-uploaded video has no supplied caption track; controls and an accessible label remain available.
              <video
                key={item.id}
                controls
                playsInline
                preload="metadata"
                aria-label={label}
                src={item.url}
              />
            );
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Mở ${label.toLowerCase()} trong thẻ mới`}
            >
              <img
                src={item.url}
                loading={priority && index === 0 ? "eager" : "lazy"}
                fetchPriority={priority && index === 0 ? "high" : "auto"}
                decoding="async"
                width={item.width || undefined}
                height={item.height || undefined}
                alt={label}
              />
            </a>
          );
        })}
    </div>
  );
}
