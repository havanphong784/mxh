import { create } from "zustand";

const STORAGE_KEY = "mxh:sound";

function readSoundPreference(): boolean {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "off") return false;
    if (value === "on") return true;
  } catch {
    // Default to enabled when storage is unavailable.
  }
  return true;
}

interface SoundStoreState {
  isEnabled: boolean;
  setEnabled: (next: boolean) => void;
  toggleSound: () => void;
  syncFromStorage: () => void;
}

export const useSoundStore = create<SoundStoreState>((set, get) => ({
  isEnabled: readSoundPreference(),
  setEnabled: (next) => {
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // Keep the selection for this visit when storage is unavailable.
    }
    set({ isEnabled: next });
  },
  toggleSound: () => {
    get().setEnabled(!get().isEnabled);
  },
  syncFromStorage: () => {
    set({ isEnabled: readSoundPreference() });
  },
}));

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      useSoundStore.getState().syncFromStorage();
    }
  });
}
