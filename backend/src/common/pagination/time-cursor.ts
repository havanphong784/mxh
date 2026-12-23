import { Temporal } from "@js-temporal/polyfill";

type Timestamp = Temporal.Instant | Date | string;

// The timestamp, tie-breaker and encoding are part of each endpoint's wire format.
function timeCursor<T extends "createdAt" | "updatedAt", K extends "id" | "postId" | "userId">(
  time: T,
  key: K,
  encoding: "base64" | "base64url",
) {
  return {
    encode(item: Record<T, Timestamp> & Record<K, string>) {
      const payload = { [time]: item[time], [key]: item[key] };
      return Buffer.from(JSON.stringify(payload)).toString(encoding);
    },
    decode(value?: string) {
      if (!value) return null;
      try {
        const payload: Record<string, unknown> = JSON.parse(
          Buffer.from(value, encoding).toString("utf8"),
        );
        const date = payload?.[time];
        const id = payload?.[key];
        if (typeof date !== "string" || typeof id !== "string" || !id) return null;
        return { [time]: Temporal.Instant.from(date), [key]: id } as Record<T, Temporal.Instant> &
          Record<K, string>;
      } catch {
        return null;
      }
    },
  };
}

export const createdCursor = timeCursor("createdAt", "id", "base64url");
export const markedCursor = timeCursor("createdAt", "postId", "base64url");
export const likeCursor = timeCursor("createdAt", "userId", "base64url");
export const inboxCursor = timeCursor("createdAt", "id", "base64");
export const conversationCursor = timeCursor("updatedAt", "id", "base64");
