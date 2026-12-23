import type { ReactNode } from "react";
import { Avatar as SharedAvatar } from "@/shared/ui/Avatar";
import { type IconName, Icon as SharedIcon } from "@/shared/ui/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import type { Author, Visibility } from "./model";
import { VISIBILITIES } from "./model";

export function Icon({
  name,
  active = false,
  size = 20,
}: {
  name: IconName;
  active?: boolean;
  size?: number;
}) {
  return <SharedIcon name={name} size={size} active={active} />;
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
      <span className="social-sr">Ai có thể xem?</span>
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
