import { legacyPrisma } from "../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { executePurgeRetention } from "./purge-retention.js";

test("executePurgeRetention deletes expired OTPs, revoked sessions, old read notifications, and orphan tombstone posts", async () => {
  let executedQueries = 0;
  let candidateQueries = 0;
  const candidates = [[{ id: "tombstone-1" }], [{ id: "tombstone-2" }], []];
  const mockTx = {
    query: async () => {
      const batch = candidates[candidateQueries++];
      assert.ok(batch, "purge must stop after the empty batch");
      return batch;
    },
    execute: async (_plan: unknown) => {
      executedQueries++;
      return { affectedRows: 2 };
    },
  };

  const mockPrisma = {
    client: {
      raw: {
        sql: () => ({
          affectedCount: () => ({
            build: () => ({}),
          }),
          returnsRow: () => ({
            build: () => ({}),
          }),
        }),
      },
      transaction: async (callback: (tx: typeof mockTx) => Promise<unknown>) => {
        return callback(mockTx);
      },
    },
  };

  const result = await executePurgeRetention(legacyPrisma(mockPrisma));

  assert.equal(candidateQueries, 3);
  assert.equal(executedQueries, 5);
  assert.equal(result.deletedOtps, 2);
  assert.equal(result.deletedSessions, 2);
  assert.equal(result.deletedNotifications, 2);
  assert.equal(result.deletedTombstonePosts, 4);
});
