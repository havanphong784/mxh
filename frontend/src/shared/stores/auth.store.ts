import { create } from "zustand";
import { sessionClient } from "../api/client.ts";
import type { AuthResult, User } from "../api/session.ts";

export type SessionPhase = "loading" | "ready" | "error";

interface AuthState {
  phase: SessionPhase;
  user: User | null;
  startup: number;
  ending: boolean;
  logoutError: string;
  setSession: (phase: SessionPhase, user: User | null) => void;
  setUser: (user: User | null) => void;
  login: (result: AuthResult) => void;
  retryStartup: () => void;
  bumpStartup: () => void;
  setEnding: (ending: boolean) => void;
  setLogoutError: (message: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  phase: "loading",
  user: null,
  startup: 0,
  ending: false,
  logoutError: "",
  setSession: (phase, user) => set({ phase, user }),
  setUser: (user) => {
    if (!user) sessionClient.setToken(null);
    set({ phase: "ready", user });
  },
  login: (result) => {
    sessionClient.setToken(result.accessToken);
    set({ phase: "ready", user: result.user, logoutError: "" });
  },
  retryStartup: () =>
    set((state) => ({ phase: "loading", user: null, startup: state.startup + 1 })),
  bumpStartup: () => set((state) => ({ startup: state.startup + 1 })),
  setEnding: (ending) => set({ ending }),
  setLogoutError: (logoutError) => set({ logoutError }),
}));
