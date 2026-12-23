import { stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventsGateway } from "./events.gateway.js";

test("WebSocket CORS uses the configured HTTP origin instead of a wildcard", () => {
  const options = Reflect.getMetadata("websockets:gateway_options", EventsGateway);

  assert.equal(options.cors.origin, process.env.CORS_ORIGIN || "http://localhost:3000");
  assert.equal(options.cors.credentials, true);
});

test("revoking a session disconnects only its WebSocket connections", () => {
  const disconnected: string[] = [];
  const sockets = new Map<string, import("socket.io").Socket>();
  const addSocket = (id: string, userId: string, sessionId: string) => {
    sockets.set(
      id,
      stub<import("socket.io").Socket>({
        data: { userId, sessionId },
        disconnect: () => {
          disconnected.push(id);
          sockets.delete(id);
        },
      }),
    );
  };
  addSocket("old", "user-1", "old-session");
  addSocket("another", "user-1", "another-session");
  addSocket("current", "user-1", "current-session");
  addSocket("other", "user-2", "other-session");
  const gateway = new EventsGateway(
    stub<NonNullable<ConstructorParameters<typeof EventsGateway>[0]>>({}),
  );
  // biome-ignore lint/complexity/useLiteralKeys: Set the private transport seam while retaining its actual Socket.IO type.
  gateway["server"] = stub<import("socket.io").Namespace>({ sockets });

  gateway.handleSessionRevoked({ sessionId: "old-session" });
  gateway.handleUserSessionsRevoked({
    userId: "user-1",
    exceptSessionId: "current-session",
  });

  assert.deepEqual(disconnected, ["old", "another"]);
});
