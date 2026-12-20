export const SPRING_TACTILE = {
  type: "spring",
  stiffness: 460,
  damping: 32,
  mass: 0.7,
} as const;

export const EASE_SNAP = [0.22, 1, 0.36, 1] as const;

export const ICON_SWAP_TRANSITION = {
  duration: 0.22,
  ease: EASE_SNAP,
} as const;

export const VIEW_TRANSITION = {
  duration: 0.2,
  ease: EASE_SNAP,
} as const;

export const ROLL_TRANSITION = {
  duration: 0.22,
  ease: EASE_SNAP,
} as const;

/**
 * Runs a theme change immediately and dispatches a lightweight GPU-composited
 * radial glow ripple from the toggle button. Avoids asynchronous View
 * Transition snapshots so theme state updates synchronously and never races
 * viewport resizes or heavy backdrop-filter layers.
 */
export function runThemeTransition(origin: HTMLElement | null, apply: () => void): void {
  const prevTheme =
    typeof document !== "undefined" ? document.documentElement.dataset.theme : undefined;
  apply();
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const diameter = Math.ceil(radius * 2);

  const ripple = document.createElement("span");
  ripple.className = "fx-theme-ripple";
  ripple.dataset.to =
    document.documentElement.dataset.theme ?? (prevTheme === "dark" ? "light" : "dark");
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.width = `${diameter}px`;
  ripple.style.height = `${diameter}px`;

  document.body.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 520);
}
