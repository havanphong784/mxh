import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

type Theme = "light" | "dark";
type ThemePreference = Theme | "system";
const STORAGE_KEY = "mxh:theme";
const isTheme = (value: string | null): value is ThemePreference =>
  value === "light" || value === "dark" || value === "system";
function readPreference(): ThemePreference | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}
let preference: ThemePreference = readPreference() ?? "dark";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const getTheme = (): Theme =>
  preference === "system" ? (systemTheme.matches ? "dark" : "light") : preference;
const listeners = new Set<() => void>();
function syncTheme() {
  document.documentElement.dataset.theme = getTheme();
  const background = getTheme() === "dark" ? "#09121f" : "#e7eef5";
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", background);
  }
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onSystem = () => syncTheme();
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    preference = readPreference() ?? "dark";
    syncTheme();
  };
  systemTheme.addEventListener("change", onSystem);
  window.addEventListener("storage", onStorage);
  syncTheme();
  return () => {
    listeners.delete(listener);
    systemTheme.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme);
  const next = theme === "dark" ? "light" : "dark";
  const label = `Chuyển sang giao diện ${next === "dark" ? "tối" : "sáng"}`;
  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        preference = next;
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Keep the selection for this visit when storage is unavailable.
        }
        syncTheme();
      }}
    >
      <Icon name={theme === "dark" ? "moon" : "sun"} size={20} />
    </button>
  );
}

export function ThemeOptions() {
  const selected = useSyncExternalStore(subscribe, () => preference);
  return (
    <fieldset className="theme-options">
      <legend>Giao diện</legend>
      {(
        [
          ["dark", "Tối"],
          ["light", "Sáng"],
          ["system", "Theo thiết bị"],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === value}
          onClick={() => {
            preference = value;
            try {
              localStorage.setItem(STORAGE_KEY, value);
            } catch {
              /* Keep this visit usable without storage. */
            }
            syncTheme();
          }}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
