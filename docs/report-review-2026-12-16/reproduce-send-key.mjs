// Run from backend/: node --import @swc-node/register/esm-register ../docs/report-review-2026-12-16/reproduce-send-key.mjs
// Isolates the service branch after a repository transaction discovers a prior message.
// Uses no real repository or gateway instance and makes no service calls to DB/cloud.
import assert from "node:assert/strict";
import { MessagingService } from "../../backend/src/modules/messaging/messaging.service.ts";

const stored = {
  id: "message-A",
  conversationId: "conversation-A",
  senderId: "user-1",
  clientMessageId: "same-key",
  body: "A",
  type: "TEXT",
  createdAt: "2026-12-16T00:00:00Z",
};
const repository = {
  findParticipant: async () => ({ userId: "user-1" }),
  findMessageByClientId: async () => null,
  createMessage: async () => ({ message: stored, created: false }),
  findMediaForMessages: async () => new Map(),
};
const service = new MessagingService(
  repository,
  {
    pushToUser: () => {
      throw new Error("Unexpected realtime call");
    },
  },
  { verify: async () => [] },
);

let observed;
try {
  const response = await service.sendMessage("user-1", "conversation-B", {
    body: "B",
    clientMessageId: "same-key",
  });
  observed = { result: "returned-message", conversationId: response.conversationId };
} catch (error) {
  observed = { result: "rejected", status: error.getStatus?.() };
}
console.log(JSON.stringify({ requestedConversation: "conversation-B", observed }));
assert.deepEqual(
  observed,
  { result: "rejected", status: 409 },
  "BR-12 requires rejection when the send key resolves to another conversation",
);
