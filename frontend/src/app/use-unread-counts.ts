import { useEffect } from "react";
import { api } from "@/shared/api/client";
import { subscribeRealtime } from "@/shared/realtime/bus";
import { useInboxStore } from "@/shared/stores/inbox.store";

export function useUnreadCounts(userId: string | undefined, pathname: string) {
  const counts = useInboxStore((state) => state.counts);
  const setCount = useInboxStore((state) => state.setCount);
  // biome-ignore lint/correctness/useExhaustiveDependencies: navigation refreshes unread counts to reconcile server changes while the socket was unavailable.
  useEffect(() => {
    if (!userId) return;
    let live = true;
    const versions = { mail: 0, bell: 0 };
    function refresh() {
      const update = (key: keyof typeof versions, endpoint: string) => {
        const ticket = ++versions[key];
        void api<{ count: number }>(endpoint)
          .then((result) => {
            if (live && versions[key] === ticket) setCount(key, result.count);
          })
          .catch(() => {});
      };
      update("mail", "/conversations/unread-count");
      update("bell", "/notifications/unread-count");
    }
    const unsubscribe = subscribeRealtime((detail) => {
      if (detail.event === "connect") void refresh();
      const key =
        detail.event === "conversation:unread-count"
          ? "mail"
          : detail.event === "notification:unread-count"
            ? "bell"
            : null;
      const count = (detail.data as { count?: number } | null)?.count;
      if (key && typeof count === "number") {
        versions[key]++;
        setCount(key, count);
      }
    });
    void refresh();
    return () => {
      live = false;
      unsubscribe();
    };
  }, [userId, pathname, setCount]);
  return counts;
}
