import { useEffect, useRef } from "react";
import { api, sessionClient } from "@/shared/api/client";
import type { AuthResult, User } from "@/shared/api/session";
import { queryClient } from "@/shared/lib/query-client";
import { useAuthStore } from "@/shared/stores/auth.store";
import { useInboxStore } from "@/shared/stores/inbox.store";

export function useSession(navigate: (to: string, replace?: boolean) => void) {
  const phase = useAuthStore((state) => state.phase);
  const user = useAuthStore((state) => state.user);
  const startup = useAuthStore((state) => state.startup);
  const logoutError = useAuthStore((state) => state.logoutError);
  const ending = useAuthStore((state) => state.ending);
  const setSession = useAuthStore((state) => state.setSession);
  const storeSetUser = useAuthStore((state) => state.setUser);
  const storeLogin = useAuthStore((state) => state.login);
  const retryStartup = useAuthStore((state) => state.retryStartup);
  const bumpStartup = useAuthStore((state) => state.bumpStartup);
  const setEnding = useAuthStore((state) => state.setEnding);
  const setLogoutError = useAuthStore((state) => state.setLogoutError);
  const authEpoch = useRef(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: startup explicitly retries session initialization after a connection failure.
  useEffect(() => {
    let active = true;
    const epoch = authEpoch.current;
    const clear = sessionClient.onExpired((reason) => {
      authEpoch.current += 1;
      queryClient.clear();
      useInboxStore.getState().reset();
      setSession("ready", null);
      if (reason === "peer") bumpStartup();
    });
    const controller = new AbortController();
    async function start() {
      try {
        const token = await sessionClient.refresh();
        if (!active || authEpoch.current !== epoch) return;
        const account = token ? await api<User>("/auth/me", { signal: controller.signal }) : null;
        if (active && authEpoch.current === epoch) setSession("ready", account);
      } catch {
        if (active && authEpoch.current === epoch) setSession("error", null);
      }
    }
    void start();
    return () => {
      active = false;
      controller.abort();
      clear();
    };
  }, [startup, setSession, bumpStartup]);
  function setUser(next: User | null) {
    authEpoch.current += 1;
    if (!next) {
      queryClient.clear();
      useInboxStore.getState().reset();
    }
    storeSetUser(next);
  }
  function login(result: AuthResult) {
    authEpoch.current += 1;
    queryClient.clear();
    useInboxStore.getState().reset();
    storeLogin(result);
  }
  function logout() {
    setEnding(true);
    setLogoutError("");
    void api("/auth/logout", { method: "POST", auth: false })
      .then(() => {
        setUser(null);
        navigate("/login", true);
      })
      .catch(() => setLogoutError("Chưa đăng xuất được. Hãy kiểm tra kết nối và thử lại."))
      .finally(() => setEnding(false));
  }

  return { user, phase, login, logout, setUser, ending, logoutError, retryStartup };
}
