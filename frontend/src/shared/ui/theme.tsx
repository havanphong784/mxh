import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { playSound } from "../lib/feedback";
import { ICON_SWAP_TRANSITION, runThemeTransition } from "../lib/motion";
import { useSoundStore } from "../stores/sound.store";
import { useThemeStore } from "../stores/theme.store";
import { Icon } from "./icons";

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
      onClick={(event) => {
        runThemeTransition(event.currentTarget, toggleTheme);
      }}
    >
      <AnimatePresence initial={false}>
        <m.span
          key={theme}
          className="toggle-icon-swap"
          initial={{ opacity: 0.35, rotate: -25, scale: 0.84 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 35, scale: 0.72 }}
          transition={ICON_SWAP_TRANSITION}
        >
          <Icon name={theme === "dark" ? "moon" : "sun"} size={20} />
        </m.span>
      </AnimatePresence>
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
      <AnimatePresence initial={false}>
        <m.span
          key={isEnabled ? "on" : "off"}
          className="toggle-icon-swap"
          initial={{ opacity: 0.35, scale: 0.84 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.72 }}
          transition={ICON_SWAP_TRANSITION}
        >
          <Icon name={isEnabled ? "volume" : "volumeOff"} size={19} active={isEnabled} />
        </m.span>
      </AnimatePresence>
    </button>
  );
}
