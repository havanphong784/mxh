import { Icon } from "./icons";
import { useThemeStore } from "./stores/theme.store";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const next = theme === "dark" ? "light" : "dark";
  const label = `Chuyển sang giao diện ${next === "dark" ? "tối" : "sáng"}`;
  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      <Icon name={theme === "dark" ? "moon" : "sun"} size={20} />
    </button>
  );
}
