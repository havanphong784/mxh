import { Icon } from "./icons";
import { playSound } from "./lib/feedback";
import { useSoundStore } from "./stores/sound.store";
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

export function SoundToggle() {
  const isEnabled = useSoundStore((state) => state.isEnabled);
  const toggleSound = useSoundStore((state) => state.toggleSound);
  const label = isEnabled ? "Tắt âm thanh hiệu ứng" : "Bật âm thanh hiệu ứng";
  return (
    <button
      className="icon-button sound-toggle"
      type="button"
      aria-label={label}
      aria-pressed={isEnabled}
      title={label}
      onClick={() => {
        const next = !isEnabled;
        toggleSound();
        if (next) playSound("bookmark");
      }}
    >
      <Icon name={isEnabled ? "volume" : "volumeOff"} size={19} />
    </button>
  );
}
