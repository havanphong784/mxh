import assert from "node:assert/strict";
import { test } from "node:test";
import { Temporal } from "@js-temporal/polyfill";
import {
  conversationCursor,
  createdCursor,
  inboxCursor,
  likeCursor,
  markedCursor,
} from "./time-cursor.js";

const instant = Temporal.Instant.from("2026-01-01T00:00:00.123456Z");
const row = { createdAt: instant, updatedAt: instant, id: "a", userId: "b", postId: "c" };

for (const [codec, time, key, encoding] of [
  [createdCursor, "createdAt", "id", "base64url"],
  [likeCursor, "createdAt", "userId", "base64url"],
  [markedCursor, "createdAt", "postId", "base64url"],
  [inboxCursor, "createdAt", "id", "base64"],
  [conversationCursor, "updatedAt", "id", "base64"],
] as const) {
  test(`cursor preserves ${time}/${key} in ${encoding}`, () => {
    const expected = { [time]: instant.toString(), [key]: row[key] };
    const encoded = Buffer.from(JSON.stringify(expected)).toString(encoding);
    assert.equal(codec.encode(row), encoded);
    assert.deepEqual(JSON.parse(JSON.stringify(codec.decode(encoded))), expected);
    for (const invalid of [
      null,
      {},
      { ...expected, [key]: "" },
      { ...expected, [time]: "invalid" },
    ]) {
      assert.equal(codec.decode(Buffer.from(JSON.stringify(invalid)).toString(encoding)), null);
    }
    assert.equal(codec.decode("not-a-cursor"), null);
    assert.equal(codec.decode(), null);
  });
}

test("inbox cursor preserves the ISO timestamp of Date records", () => {
  const record = { createdAt: new Date("2026-01-01T00:00:00.123Z"), id: "notice" };
  const encoded = inboxCursor.encode(record);
  assert.equal(encoded, Buffer.from(JSON.stringify(record)).toString("base64"));
  assert.equal(
    inboxCursor.decode(encoded)?.createdAt.epochMilliseconds,
    record.createdAt.getTime(),
  );
});
