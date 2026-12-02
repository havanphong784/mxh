import assert from "node:assert/strict";
import { before, test } from "node:test";

/**
 * Black-box contract tests.
 *
 * This file intentionally imports no application module. It only exercises the
 * public HTTP contract of a running backend selected by E2E_BASE_URL.
 */

type JsonObject = Record<string, unknown>;
type HttpResult = {
  status: number;
  headers: Headers;
  body: unknown;
};

type RequestOptions = {
  token?: string;
  cookie?: string;
  body?: unknown;
  method?: string;
};

const baseUrl = process.env.E2E_BASE_URL?.replace(/\/$/, "");
const primaryEmail = process.env.E2E_EMAIL;
const primaryPassword = process.env.E2E_PASSWORD;
const secondaryEmail = process.env.E2E_SECONDARY_EMAIL;
const secondaryPassword = process.env.E2E_SECONDARY_PASSWORD;
const hasPrimaryCredentials = Boolean(baseUrl && primaryEmail && primaryPassword);
const hasPrimarySetup = Boolean(baseUrl && (process.env.E2E_ACCESS_TOKEN || hasPrimaryCredentials));
const hasSecondarySetup = Boolean(
  baseUrl && (process.env.E2E_SECONDARY_ACCESS_TOKEN || (secondaryEmail && secondaryPassword)),
);
const hasRefreshSetup = Boolean(
  baseUrl && (process.env.E2E_REFRESH_COOKIE || hasPrimaryCredentials),
);

let primaryToken = process.env.E2E_ACCESS_TOKEN;
let primaryCookie = process.env.E2E_REFRESH_COOKIE;
let secondaryToken = process.env.E2E_SECONDARY_ACCESS_TOKEN;
let primaryUser: JsonObject | undefined;
let secondaryUser: JsonObject | undefined;
let publicPostId = process.env.E2E_POST_ID;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredObject(value: unknown, context: string): JsonObject {
  assert.equal(isObject(value), true, `${context} must be a JSON object`);
  return value as JsonObject;
}

function requiredString(value: unknown, context: string): string {
  assert.equal(typeof value, "string", `${context} must be a string`);
  return value as string;
}

function requiredArray(value: unknown, context: string): unknown[] {
  assert.equal(Array.isArray(value), true, `${context} must be an array`);
  return value as unknown[];
}

function assertCursorPage(body: unknown, context: string): JsonObject {
  const result = requiredObject(body, context);
  requiredArray(result.items, `${context}.items`);
  assert.ok("nextCursor" in result, `${context}.nextCursor is required`);
  assert.ok(result.nextCursor === null || typeof result.nextCursor === "string");
  return result;
}

function collectSetCookies(headers: Headers): string[] {
  const responseHeaders = headers as Headers & { getSetCookie?: () => string[] };
  const values = responseHeaders.getSetCookie?.() ?? [];
  if (values.length > 0) return values.map((value) => value.split(";", 1)[0]);
  const value = headers.get("set-cookie");
  return value ? [value.split(";", 1)[0]] : [];
}

function updateCookieJar(headers: Headers): void {
  const cookies = collectSetCookies(headers);
  const refresh = cookies.find((cookie) => cookie.startsWith("refreshToken="));
  if (refresh) primaryCookie = refresh;
}

async function request(path: string, options: RequestOptions = {}): Promise<HttpResult> {
  assert.ok(baseUrl, "E2E_BASE_URL is required");
  const headers = new Headers({ Accept: "application/json" });
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.cookie) headers.set("Cookie", options.cookie);
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? (options.body === undefined ? "GET" : "POST"),
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = text;
    }
  }
  updateCookieJar(response.headers);
  return { status: response.status, headers: response.headers, body };
}

async function login(
  email: string,
  password: string,
): Promise<{ token: string; cookie?: string; user: JsonObject }> {
  const result = await request("/auth/login", { body: { email, password } });
  assert.equal(result.status, 200);
  const body = requiredObject(result.body, "login response");
  const token = requiredString(body.accessToken, "login response.accessToken");
  const user = requiredObject(body.user, "login response.user");
  const cookie = collectSetCookies(result.headers).find((value) =>
    value.startsWith("refreshToken="),
  );
  return { token, cookie, user };
}

function contractTest(name: string, setup: boolean, callback: () => Promise<void>): void {
  test(name, { skip: !setup }, callback);
}

before(async () => {
  if (!baseUrl) return;

  if (!primaryToken && primaryEmail && primaryPassword) {
    const session = await login(primaryEmail, primaryPassword);
    primaryToken = session.token;
    primaryCookie = session.cookie ?? primaryCookie;
    primaryUser = session.user;
  }
  if (!secondaryToken && secondaryEmail && secondaryPassword) {
    secondaryToken = (await login(secondaryEmail, secondaryPassword)).token;
  }

  if (primaryToken && !publicPostId) {
    const created = await request("/posts", {
      token: primaryToken,
      body: {
        content: `black-box contract fixture ${Date.now()}`,
        visibility: "PUBLIC",
      },
    });
    if (created.status === 201 && isObject(created.body)) {
      publicPostId = typeof created.body.id === "string" ? created.body.id : undefined;
    }
  }
});

test("GET /health exposes a public healthy status", { skip: !baseUrl }, async () => {
  const result = await request("/health");

  assert.equal(result.status, 200);
  const body = requiredObject(result.body, "health response");
  assert.equal(body.status, "ok");
  assert.equal(typeof body.timestamp, "string");
});

test("protected resources reject requests without an access token", {
  skip: !baseUrl,
}, async () => {
  const result = await request("/users/me");

  assert.equal(result.status, 401);
  const body = requiredObject(result.body, "unauthorized response");
  assert.equal(typeof body.code, "string");
  assert.equal(typeof body.message, "string");
});

contractTest(
  "valid login returns an access token and refresh cookie",
  hasPrimaryCredentials,
  async () => {
    assert.ok(primaryEmail && primaryPassword);
    const result = await request("/auth/login", {
      body: { email: primaryEmail, password: primaryPassword },
    });

    assert.equal(result.status, 200);
    const body = requiredObject(result.body, "login response");
    primaryToken = requiredString(body.accessToken, "login response.accessToken");
    primaryUser = requiredObject(body.user, "login response.user");
    const cookies = collectSetCookies(result.headers);
    assert.ok(cookies.some((cookie) => cookie.startsWith("refreshToken=")));
    assert.equal("refreshToken" in body, false);
  },
);

contractTest(
  "invalid login returns a machine-readable unauthorized error",
  hasPrimaryCredentials,
  async () => {
    assert.ok(primaryEmail);
    const result = await request("/auth/login", {
      body: { email: primaryEmail, password: "definitely-invalid" },
    });

    assert.equal(result.status, 401);
    const body = requiredObject(result.body, "invalid login response");
    assert.equal(body.code, "AUTH_INVALID_CREDENTIALS");
  },
);

contractTest("authenticated user can read its own public profile", hasPrimarySetup, async () => {
  assert.ok(primaryToken);
  const result = await request("/auth/me", { token: primaryToken });

  assert.equal(result.status, 200);
  const body = requiredObject(result.body, "auth me response");
  assert.equal(typeof body.id, "string");
  assert.equal(typeof body.email, "string");
  assert.equal(typeof body.username, "string");
  assert.equal("passwordHash" in body, false);
  primaryUser = body;
});

contractTest("refresh rotates the session using the HttpOnly cookie", hasRefreshSetup, async () => {
  assert.ok(primaryCookie);
  const result = await request("/auth/refresh", { method: "POST", cookie: primaryCookie });

  assert.equal(result.status, 200, JSON.stringify(result.body));
  const body = requiredObject(result.body, "refresh response");
  primaryToken = requiredString(body.accessToken, "refresh response.accessToken");
  assert.equal("refreshToken" in body, false);
  assert.ok(collectSetCookies(result.headers).some((cookie) => cookie.startsWith("refreshToken=")));
});

contractTest(
  "invalid post input returns validation or business failure without creating a post",
  hasPrimarySetup,
  async () => {
    assert.ok(primaryToken);
    const result = await request("/posts", {
      token: primaryToken,
      body: { content: "" },
    });

    assert.equal(result.status, 400);
    const body = requiredObject(result.body, "invalid post response");
    assert.equal(typeof body.code, "string");
  },
);

contractTest(
  "post detail exposes the documented response shape",
  Boolean(hasPrimarySetup && publicPostId),
  async () => {
    assert.ok(primaryToken && publicPostId);
    const result = await request(`/posts/${publicPostId}`, { token: primaryToken });

    assert.equal(result.status, 200);
    const body = requiredObject(result.body, "post detail response");
    assert.equal(body.id, publicPostId);
    assert.equal(typeof body.content, "string");
    assert.equal(typeof body.visibility, "string");
    assert.equal(typeof body.author, "object");
    assert.equal(typeof body.counters, "object");
    assert.equal(typeof body.interactions, "object");
    assert.equal("passwordHash" in body, false);
  },
);

contractTest("feed, explore, and search return cursor pages", hasPrimarySetup, async () => {
  assert.ok(primaryToken);
  for (const path of ["/posts/feed", "/posts/explore", "/posts/search?q=black-box"]) {
    const result = await request(path, { token: primaryToken });
    assert.equal(result.status, 200, path);
    assertCursorPage(result.body, path);
  }
});

contractTest("bookmarks and liked posts return cursor pages", hasPrimarySetup, async () => {
  assert.ok(primaryToken);
  for (const path of ["/posts/bookmarks", "/posts/liked"]) {
    const result = await request(path, { token: primaryToken });
    assert.equal(result.status, 200, path);
    assertCursorPage(result.body, path);
  }
});

contractTest(
  "post interactions expose their public mutation contracts",
  Boolean(hasPrimarySetup && publicPostId),
  async () => {
    assert.ok(primaryToken && publicPostId);

    const like = await request(`/posts/${publicPostId}/like`, {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(like.status, 200);
    const likeBody = requiredObject(like.body, "like response");
    assert.equal(typeof likeBody.liked, "boolean");
    assert.equal(typeof likeBody.likeCount, "number");

    const unlike = await request(`/posts/${publicPostId}/like`, {
      token: primaryToken,
      method: "DELETE",
    });
    assert.equal(unlike.status, 204);

    const bookmark = await request(`/posts/${publicPostId}/bookmark`, {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(bookmark.status, 200);
    assert.equal(typeof requiredObject(bookmark.body, "bookmark response").bookmarked, "boolean");

    const unbookmark = await request(`/posts/${publicPostId}/bookmark`, {
      token: primaryToken,
      method: "DELETE",
    });
    assert.equal(unbookmark.status, 204);

    const repost = await request(`/posts/${publicPostId}/repost`, {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(repost.status, 200);
    const repostBody = requiredObject(repost.body, "repost response");
    assert.equal(typeof repostBody.reposted, "boolean");
    assert.equal(typeof repostBody.repostCount, "number");

    const unrepost = await request(`/posts/${publicPostId}/repost`, {
      token: primaryToken,
      method: "DELETE",
    });
    assert.equal(unrepost.status, 204);
  },
);

contractTest(
  "post likes are exposed as a paginated public collection",
  Boolean(hasPrimarySetup && publicPostId),
  async () => {
    assert.ok(primaryToken && publicPostId);
    const result = await request(`/posts/${publicPostId}/likes?limit=20`, {
      token: primaryToken,
    });

    assert.equal(result.status, 200);
    const body = requiredObject(result.body, "post likes response");
    requiredArray(body.items, "post likes.items");
    assert.ok("nextCursor" in body || "pagination" in body);
  },
);

contractTest(
  "replies and ancestors use cursor/page response contracts",
  Boolean(hasPrimarySetup && publicPostId),
  async () => {
    assert.ok(primaryToken && publicPostId);
    const reply = await request("/posts", {
      token: primaryToken,
      body: { content: `black-box reply ${Date.now()}`, parentId: publicPostId },
    });
    assert.equal(reply.status, 201);

    const replies = await request(`/posts/${publicPostId}/replies`, { token: primaryToken });
    assert.equal(replies.status, 200);
    assertCursorPage(replies.body, "replies response");

    const ancestors = await request(`/posts/${publicPostId}/ancestors`, { token: primaryToken });
    assert.equal(ancestors.status, 200);
    const ancestorsBody = requiredObject(ancestors.body, "ancestors response");
    requiredArray(ancestorsBody.ancestors, "ancestors response.ancestors");
  },
);

contractTest(
  "user discovery and social read endpoints expose public profiles",
  hasPrimarySetup,
  async () => {
    assert.ok(primaryToken);
    const search = await request("/users/search?q=mx&limit=20", { token: primaryToken });
    assert.equal(search.status, 200);
    assertCursorPage(search.body, "user search response");

    const suggestions = await request("/users/suggestions", { token: primaryToken });
    assert.equal(suggestions.status, 200);
    requiredArray(
      requiredObject(suggestions.body, "suggestions response").items,
      "suggestions.items",
    );

    assert.ok(primaryUser);
    const username = requiredString(primaryUser.username, "authenticated user.username");
    const profile = await request(`/users/${encodeURIComponent(username)}`, {
      token: primaryToken,
    });
    assert.equal(profile.status, 200);
    const profileBody = requiredObject(profile.body, "public profile response");
    assert.equal(profileBody.username, username);
    assert.equal("passwordHash" in profileBody, false);

    for (const suffix of ["followers", "following", "posts", "replies"]) {
      const result = await request(`/users/${encodeURIComponent(username)}/${suffix}`, {
        token: primaryToken,
      });
      assert.equal(result.status, 200, suffix);
      assertCursorPage(result.body, `${suffix} response`);
    }
  },
);

contractTest(
  "followers and following can be changed through the authenticated user",
  Boolean(hasPrimarySetup && hasSecondarySetup),
  async () => {
    assert.ok(primaryToken && secondaryToken);
    if (!secondaryUser) {
      const me = await request("/auth/me", { token: secondaryToken });
      assert.equal(me.status, 200);
      secondaryUser = requiredObject(me.body, "secondary auth me response");
    }
    const targetUserId = requiredString(secondaryUser.id, "secondary user.id");

    const reset = await request(`/users/${targetUserId}/follow`, {
      token: primaryToken,
      method: "DELETE",
    });
    assert.ok([204, 400].includes(reset.status));

    const follow = await request(`/users/${targetUserId}/follow`, {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(follow.status, 200);
    assert.equal(typeof requiredObject(follow.body, "follow response").message, "string");

    const unfollow = await request(`/users/${targetUserId}/follow`, {
      token: primaryToken,
      method: "DELETE",
    });
    assert.equal(unfollow.status, 204);
  },
);

contractTest(
  "media upload signature returns a client-safe upload contract",
  hasPrimarySetup,
  async () => {
    assert.ok(primaryToken);
    const result = await request("/media/upload-signature?folder=posts&mediaType=image", {
      token: primaryToken,
    });

    assert.equal(result.status, 200);
    const body = requiredObject(result.body, "upload signature response");
    for (const field of [
      "signature",
      "timestamp",
      "apiKey",
      "cloudName",
      "folder",
      "resourceType",
    ]) {
      assert.ok(field in body, `${field} is required`);
    }
    assert.equal(typeof body.signature, "string");
    assert.equal(typeof body.timestamp, "number");
    assert.equal(typeof body.folder, "string");
    assert.equal(typeof body.resourceType, "string");
    assert.equal("apiSecret" in body, false);
  },
);

contractTest(
  "notifications expose list, unread count, and read mutation contracts",
  hasPrimarySetup,
  async () => {
    assert.ok(primaryToken);
    const list = await request("/notifications", { token: primaryToken });
    assert.equal(list.status, 200);
    const listBody = requiredObject(list.body, "notifications response");
    requiredArray(listBody.data, "notifications.data");
    assert.ok("nextCursor" in listBody);
    assert.equal(typeof listBody.hasMore, "boolean");

    const unread = await request("/notifications/unread-count", { token: primaryToken });
    assert.equal(unread.status, 200);
    assert.equal(typeof requiredObject(unread.body, "unread response").count, "number");

    const readAll = await request("/notifications/read-all", {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(readAll.status, 200);
    const readAllBody = requiredObject(readAll.body, "read-all response");
    assert.equal(readAllBody.success, true);
    assert.equal(typeof readAllBody.count, "number");
  },
);

contractTest(
  "direct messaging exposes conversation, message, and read contracts",
  Boolean(hasPrimarySetup && hasSecondarySetup),
  async () => {
    assert.ok(primaryToken && secondaryToken);
    if (!secondaryUser) {
      const me = await request("/auth/me", { token: secondaryToken });
      assert.equal(me.status, 200);
      secondaryUser = requiredObject(me.body, "secondary auth me response");
    }
    const targetUserId = requiredString(secondaryUser.id, "secondary user.id");

    const direct = await request("/conversations/direct", {
      token: primaryToken,
      body: { targetUserId },
    });
    assert.equal(direct.status, 201);
    const conversation = requiredObject(direct.body, "direct conversation response");
    const conversationId = requiredString(conversation.id, "conversation.id");

    const list = await request("/conversations", { token: primaryToken });
    assert.equal(list.status, 200);
    const listBody = requiredObject(list.body, "conversation list response");
    requiredArray(listBody.data, "conversation list.data");
    assert.equal(typeof listBody.hasMore, "boolean");

    const detail = await request(`/conversations/${conversationId}`, { token: primaryToken });
    assert.equal(detail.status, 200);
    assert.equal(requiredObject(detail.body, "conversation detail response").id, conversationId);

    const mediaSignature = await request(
      `/conversations/${conversationId}/media/upload-signature`,
      {
        token: primaryToken,
        method: "POST",
      },
    );
    assert.equal(mediaSignature.status, 201);
    const mediaSignatureBody = requiredObject(
      mediaSignature.body,
      "message upload signature response",
    );
    assert.equal(typeof mediaSignatureBody.signature, "string");
    assert.equal(typeof mediaSignatureBody.folder, "string");

    const sent = await request(`/conversations/${conversationId}/messages`, {
      token: primaryToken,
      body: {
        body: `black-box message ${Date.now()}`,
        clientMessageId: `black-box-${Date.now()}`,
      },
    });
    assert.equal(sent.status, 201);
    const sentBody = requiredObject(sent.body, "message response");
    const messageId = requiredString(sentBody.id, "message.id");

    const messages = await request(`/conversations/${conversationId}/messages`, {
      token: primaryToken,
    });
    assert.equal(messages.status, 200);
    const messagesBody = requiredObject(messages.body, "message list response");
    requiredArray(messagesBody.data, "message list.data");
    assert.equal(typeof messagesBody.hasMore, "boolean");
    assert.ok(messageId.length > 0);

    const unread = await request("/conversations/unread-count", { token: primaryToken });
    assert.equal(unread.status, 200);
    assert.equal(typeof requiredObject(unread.body, "message unread response").count, "number");

    const read = await request(`/conversations/${conversationId}/read`, {
      token: primaryToken,
      method: "POST",
    });
    assert.equal(read.status, 200);
    assert.equal(requiredObject(read.body, "conversation read response").success, true);
  },
);

contractTest(
  "logout returns a public success response for a fresh session",
  hasPrimaryCredentials,
  async () => {
    assert.ok(primaryEmail && primaryPassword);
    const session = await login(primaryEmail, primaryPassword);
    assert.ok(session.cookie);
    const result = await request("/auth/logout", {
      method: "POST",
      cookie: session.cookie,
    });

    assert.equal(result.status, 200);
    assert.equal(typeof requiredObject(result.body, "logout response").message, "string");
  },
);

function websocketOrigin(): string {
  assert.ok(baseUrl);
  const url = new URL(baseUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.origin;
}

function socketHandshake(token?: string): Promise<"connected" | "closed"> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`${websocketOrigin()}/socket.io/?EIO=4&transport=websocket`);
    const timeout = setTimeout(() => {
      socket.close();
      reject(new Error("WebSocket handshake timed out"));
    }, 5_000);
    socket.addEventListener("message", (event) => {
      const packet = String(event.data);
      if (packet.startsWith("0")) {
        socket.send(`40${JSON.stringify(token ? { token } : {})}`);
      } else if (packet.startsWith("41")) {
        clearTimeout(timeout);
        socket.close();
        resolve("closed");
      } else if (packet.startsWith("40")) {
        if (token) {
          clearTimeout(timeout);
          socket.close();
          resolve("connected");
        }
      }
    });
    socket.addEventListener("close", () => {
      clearTimeout(timeout);
      if (token) reject(new Error("authenticated WebSocket closed before connection"));
      else resolve("closed");
    });
    socket.addEventListener("error", () => {
      clearTimeout(timeout);
      if (token) reject(new Error("authenticated WebSocket handshake failed"));
    });
  });
}

test("WebSocket rejects a connection without an authentication token", {
  skip: !baseUrl,
}, async () => {
  assert.equal(await socketHandshake(), "closed");
});

contractTest(
  "WebSocket accepts a valid access token at the public handshake boundary",
  hasPrimarySetup,
  async () => {
    assert.ok(primaryToken);
    assert.equal(await socketHandshake(primaryToken), "connected");
  },
);
