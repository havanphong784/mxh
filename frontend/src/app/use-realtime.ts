import { useEffect } from "react";
import { io } from "socket.io-client";
import { apiOrigin, sessionClient } from "@/shared/api/client";
import { queryClient } from "@/shared/lib/query-client";
import { emitRealtime } from "@/shared/realtime/bus";
import { bindTypingSocket, createSocketRecovery } from "@/shared/realtime/socket";

export function useRealtime(userId?: string) {
  useEffect(() => {
    const receive = (event: Event) => {
      const detail = (event as CustomEvent<{ event?: unknown; data?: unknown }>).detail;
      if (typeof detail?.event === "string") emitRealtime(detail.event, detail.data);
    };
    window.addEventListener("mxh:realtime", receive);
    return () => window.removeEventListener("mxh:realtime", receive);
  }, []);
  useEffect(() => {
    if (!userId) return;
    const socket = io(apiOrigin || window.location.origin, {
      auth: (callback) => callback({ token: sessionClient.getToken() }),
    });
    const relay = (event: string, data: unknown) => {
      emitRealtime(event, data);
      if (
        event === "connect" ||
        event.startsWith("conversation:") ||
        event.startsWith("notification:")
      ) {
        void queryClient.invalidateQueries({ queryKey: ["inbox"] });
      }
    };
    const unbindTyping = bindTypingSocket(socket);
    socket.onAny(relay);
    socket.on("connect", () => relay("connect", null));
    const recovery = createSocketRecovery(socket, sessionClient.refresh);
    socket.on("connect", recovery.connected);
    socket.on("connect_error", () => {
      void recovery.recover();
    });
    socket.on("disconnect", (reason) => {
      relay("disconnect", null);
      if (reason === "io server disconnect") void recovery.recover();
    });
    return () => {
      unbindTyping();
      relay("disconnect", null);
      recovery.dispose();
      socket.offAny(relay);
      socket.off();
      socket.disconnect();
    };
  }, [userId]);
}
