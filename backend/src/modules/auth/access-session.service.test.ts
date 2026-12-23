import assert from "node:assert/strict";
import { test } from "node:test";
import { DomainException } from "../../common/exceptions/domain.exception.js";
import { stub } from "../../testing/stub.js";
import { AccessSessionService } from "./access-session.service.js";

test("revoked access sessions expose AUTH_SESSION_REVOKED", async () => {
  const jwt = {
    async verifyAsync() {
      return {
        sub: "user-1",
        email: "user@example.test",
        username: "user",
        sessionId: "session-1",
      };
    },
  };
  const session = {
    userId: "user-1",
    isRevoked: true,
    expiresAt: new Date(Date.now() + 60_000),
    isActive: true,
    isEmailVerified: true,
  };
  const users = {
    async getAccessSessionState() {
      return session;
    },
  };
  const service = new AccessSessionService(
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[0]>>(jwt),
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[1]>>(users),
  );

  await assert.rejects(service.verifyAccessToken("valid-token"), (error: unknown) => {
    assert.ok(error instanceof DomainException);
    assert.equal(error.code, "AUTH_SESSION_REVOKED");
    return true;
  });
});

test("expired access tokens expose AUTH_TOKEN_EXPIRED", async () => {
  const jwt = {
    async verifyAsync() {
      const error = new Error("jwt expired");
      error.name = "TokenExpiredError";
      throw error;
    },
  };
  const service = new AccessSessionService(
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[0]>>(jwt),
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[1]>>({}),
  );

  await assert.rejects(service.verifyAccessToken("expired-token"), (error: unknown) => {
    assert.ok(error instanceof DomainException);
    assert.equal(error.code, "AUTH_TOKEN_EXPIRED");
    return true;
  });
});

test("access token validation reads session state through the Users facade", async () => {
  const payload = {
    sub: "user-1",
    email: "user@example.test",
    username: "user",
    sessionId: "session-1",
  };
  const jwt = {
    async verifyAsync() {
      return payload;
    },
  };
  const users = {
    async getAccessSessionState(id: string) {
      assert.equal(id, "session-1");
      return {
        userId: "user-1",
        isRevoked: false,
        expiresAt: new Date(Date.now() + 60_000),
        isActive: true,
        isEmailVerified: true,
      };
    },
  };
  const service = new AccessSessionService(
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[0]>>(jwt),
    stub<NonNullable<ConstructorParameters<typeof AccessSessionService>[1]>>(users),
  );

  assert.deepEqual(await service.verifyAccessToken("valid-token"), payload);
});
