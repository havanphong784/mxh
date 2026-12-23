export type AuthSyncMessage =
  | { type: "request-token"; requestId: string; rejectedToken?: string; sourceId?: string }
  | { type: "token"; requestId?: string; token: string; sourceId?: string }
  | { type: "session-changed"; sourceId?: string }
  | { type: "session-ended"; sourceId?: string };

export type AuthSync = {
  publish(message: AuthSyncMessage): void;
  subscribe(listener: (message: AuthSyncMessage) => void): () => void;
};

export function createBrowserAuthSync(): AuthSync | undefined {
  if (typeof window === "undefined" || typeof window.BroadcastChannel === "undefined")
    return undefined;
  const channel = new window.BroadcastChannel("mxh-auth");
  return {
    publish(message) {
      channel.postMessage(message);
    },
    subscribe(listener) {
      const receive = (event: MessageEvent<AuthSyncMessage>) => listener(event.data);
      channel.addEventListener("message", receive);
      return () => channel.removeEventListener("message", receive);
    },
  };
}

export function tokenClaims(
  token: string,
): { sub?: string; sessionId?: string; exp?: number } | null {
  const encoded = token.split(".")[1];
  if (!encoded) return null;
  try {
    const json = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(json) as unknown;
    if (!claims || typeof claims !== "object") return null;
    const value = claims as Record<string, unknown>;
    return {
      sub: typeof value.sub === "string" ? value.sub : undefined,
      sessionId: typeof value.sessionId === "string" ? value.sessionId : undefined,
      exp: typeof value.exp === "number" ? value.exp : undefined,
    };
  } catch {
    return null;
  }
}

export function isUsableToken(token: string, now = Date.now()): boolean {
  const exp = tokenClaims(token)?.exp;
  return exp === undefined || exp * 1000 > now;
}

export function sameSession(left: string, right: string): boolean {
  if (left === right) return true;
  const a = tokenClaims(left);
  const b = tokenClaims(right);
  // Refresh rotation creates a new server session ID for the same subject.
  // Explicit login/logout is carried separately by session lifecycle messages.
  return Boolean(a?.sub && a.sub === b?.sub);
}
