import { create } from "zustand";

export interface UnreadCounts {
  mail: number;
  bell: number;
}

interface InboxStoreState {
  counts: UnreadCounts;
  setCount: (key: keyof UnreadCounts, count: number) => void;
  reset: () => void;
}

export const useInboxStore = create<InboxStoreState>((set) => ({
  counts: { mail: 0, bell: 0 },
  setCount: (key, count) =>
    set((state) =>
      state.counts[key] === count ? state : { counts: { ...state.counts, [key]: count } },
    ),
  reset: () => set({ counts: { mail: 0, bell: 0 } }),
}));
