import assert from "node:assert/strict";
import test from "node:test";
import { emitRealtime, subscribeRealtime } from "../src/shared/realtime/bus.ts";

test("realtime bus delivers event and payload to every active subscriber", () => {
  const first: unknown[] = [];
  const second: unknown[] = [];
  const stopFirst = subscribeRealtime((message) => first.push(message));
  const stopSecond = subscribeRealtime((message) => second.push(message));
  try {
    const payload = { conversationId: "c1", id: "m1" };
    emitRealtime("conversation:new-message", payload);
    assert.deepEqual(first, [{ event: "conversation:new-message", data: payload }]);
    assert.deepEqual(second, [{ event: "conversation:new-message", data: payload }]);
  } finally {
    stopFirst();
    stopSecond();
  }
});

test("realtime unsubscribe is idempotent and stops later delivery", () => {
  const received: string[] = [];
  const unsubscribe = subscribeRealtime(({ event }) => received.push(event));
  unsubscribe();
  unsubscribe();
  emitRealtime("notification:created", {});
  assert.deepEqual(received, []);
});
