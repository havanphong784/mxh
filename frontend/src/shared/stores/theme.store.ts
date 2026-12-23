import { create } from "zustand";

export type Theme = "light" | "dark";

const STORAGE_KEY = "mxh:theme";
const isTheme = (value: string | null): value is Theme => value === "light" || value === "dark";

function readPreference(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

const systemTheme =
  typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function resolveTheme(preference: Theme | null): Theme {
  return preference ?? (systemTheme?.matches ? "dark" : "light");
}

function applyTheme(preference: Theme | null): void {
  if (typeof document === "undefined") return;
  if (preference) document.documentElement.dataset.theme = preference;
  else document.documentElement.removeAttribute("data-theme");
  const background = getComputedStyle(document.documentElement).backgroundColor;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", background);
  }
}

interface ThemeStoreState {
  preference: Theme | null;
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  syncFromSystem: () => void;
  syncFromStorage: () => void;
}

const initialPreference = readPreference();
applyTheme(initialPreference);

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  preference: initialPreference,
  theme: resolveTheme(initialPreference),
  setTheme: (next) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep the selection for this visit when storage is unavailable.
    }
    applyTheme(next);
    set({ preference: next, theme: next });
  },
  toggleTheme: () => {
    const next: Theme = get().theme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },
  syncFromSystem: () => {
    const { preference } = get();
    applyTheme(preference);
    set({ theme: resolveTheme(preference) });
  },
  syncFromStorage: () => {
    const preference = readPreference();
    applyTheme(preference);
    set({ preference, theme: resolveTheme(preference) });
  },
}));

if (typeof window !== "undefined") {
  systemTheme?.addEventListener("change", () => useThemeStore.getState().syncFromSystem());
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      useThemeStore.getState().syncFromStorage();
    }
  });
}
