import { legacyPrisma, stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { Temporal } from "@js-temporal/polyfill";
import { activeAuthor, createPostsService, postFixture } from "./posts.fixtures.js";
import type { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

test("profile replies advance past hidden roots and preserve the deleted parent projection", async () => {
  const createdAt = Temporal.Instant.from("2026-01-01T00:00:00Z");
  const root = postFixture({
    id: "root",
    rootId: null,
    parentId: null,
    visibility: "PUBLIC",
    createdAt,
  });
  const visible = postFixture({
    rootId: root.id,
    createdAt,
    parent: { id: "parent", isDeleted: true, authorId: "a", content: "removed", createdAt },
  });
  const hidden = postFixture({ id: "hidden", rootId: "missing", createdAt });
  const repository = stub<PostsRepository>({
    async listUserReplies() {
      return [visible, hidden, visible];
    },
    async findManyWithAuthors() {
      return [root];
    },
  });
  const service = new PostsService(
    repository,
    stub<ConstructorParameters<typeof PostsService>[1]>({}),
    stub<ConstructorParameters<typeof PostsService>[2]>({}),
    stub<ConstructorParameters<typeof PostsService>[3]>({
      async findActiveUserByUsername() {
        return activeAuthor("a");
      },
    }),
  );
  const page = await service.getUserReplies("a", { limit: 2 });
  assert.equal(page.items.length, 1);
  const [reply] = page.items;
  assert.ok(!reply.isDeleted && !reply.isUnavailable);
  assert.equal(reply.parent?.content, null);
  assert.equal(
    page.nextCursor,
    Buffer.from(JSON.stringify({ createdAt, id: "hidden" })).toString("base64url"),
  );
});

test("feed pagination reads through PostsRepository", async () => {
  const post = postFixture({
    id: "post-id",
    authorId: "viewer-id",
    author: activeAuthor("viewer-id"),
    parentId: null,
    rootId: null,
    visibility: "PUBLIC",
  });
  const repository = {
    async findManyWithAuthors() {
      return [];
    },
    async listFeedPosts() {
      return [post];
    },
    async findViewerMarks() {
      return { likes: [], reposts: [], bookmarks: [] };
    },
  };
  const users = {
    async ensureActiveUser() {},
    async getFollowedIds() {
      return [];
    },
    async getActiveFollowingIds() {
      return [];
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  const page = await service.getFeed("viewer-id", { limit: 20 });
  assert.equal(page.items[0].id, "post-id");
});

test("searching media posts keeps public root filtering and escapes the search term", async () => {
  const filters: string[] = [];
  const fields = {
    visibility: {
      eq(value: string) {
        filters.push(`visibility:${value}`);
        return true;
      },
    },
    parentId: {
      isNull() {
        filters.push("root-only");
        return true;
      },
    },
    isDeleted: {
      eq(value: boolean) {
        filters.push(`deleted:${value}`);
        return true;
      },
    },
    author: {
      some(
        callback: (value: {
          isActive: { eq(): boolean };
          isEmailVerified: { eq(): boolean };
        }) => unknown,
      ) {
        callback({ isActive: { eq: () => true }, isEmailVerified: { eq: () => true } });
        return true;
      },
    },
    content: {
      ilike(value: string) {
        filters.push(`content:${value}`);
        return true;
      },
    },
    media: {
      some(callback: (value: { type: { in(values: string[]): boolean } }) => unknown) {
        callback({
          type: {
            in(values: string[]) {
              filters.push(`media:${values.join(",")}`);
              return true;
            },
          },
        });
        return true;
      },
    },
    createdAt: { desc: () => true },
    id: { desc: () => true },
  };
  const postQuery = {
    where(callback: (value: typeof fields) => unknown) {
      callback(fields);
      return postQuery;
    },
    orderBy() {
      return postQuery;
    },
    limit() {
      return postQuery;
    },
    include() {
      return postQuery;
    },
    async all() {
      return [];
    },
  };
  const service = createPostsService(
    legacyPrisma({ client: { orm: { public: { Post: postQuery } } } }),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  await service.getExplore({ limit: 20, mediaOnly: "true" }, undefined, "100%");

  assert.ok(filters.includes("visibility:PUBLIC"));
  assert.ok(filters.includes("root-only"));
  assert.ok(filters.includes("deleted:false"));
  assert.ok(filters.includes("content:%100\\%%"));
  assert.ok(filters.includes("media:IMAGE,VIDEO"));
});

test("an invalid post cursor is ignored instead of being sent to the database", async () => {
  let cursorWasApplied = false;
  const query = {
    where() {
      return query;
    },
    orderBy() {
      return query;
    },
    cursor() {
      cursorWasApplied = true;
      return query;
    },
    limit() {
      return query;
    },
    include() {
      return query;
    },
    async all() {
      return [];
    },
  };
  const prisma = { client: { orm: { public: { Post: query } } } };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );
  const invalidCursor = Buffer.from(JSON.stringify({ createdAt: "not-a-date", id: null })).toString(
    "base64url",
  );

  const response = await service.getExplore({ cursor: invalidCursor, limit: 20 });

  assert.equal(cursorWasApplied, false);
  assert.deepEqual(response, { items: [], nextCursor: null });
});

test("a valid post cursor uses a Temporal.Instant for Prisma pagination", async () => {
  let appliedCursor: { createdAt: Temporal.Instant; id: string } | undefined;
  const query = {
    where() {
      return query;
    },
    orderBy() {
      return query;
    },
    cursor(value: { createdAt: Temporal.Instant; id: string }) {
      appliedCursor = value;
      return query;
    },
    limit() {
      return query;
    },
    include() {
      return query;
    },
    async all() {
      return [];
    },
  };
  const prisma = { client: { orm: { public: { Post: query } } } };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );
  const createdAt = "2026-10-26T12:34:56.123456Z";
  const cursor = Buffer.from(JSON.stringify({ createdAt, id: "post-1" })).toString("base64url");

  await service.getExplore({ cursor, limit: 20 });

  assert.ok(appliedCursor);
  assert.ok(appliedCursor.createdAt instanceof Temporal.Instant);
  assert.equal(appliedCursor.createdAt.toString(), createdAt);
  assert.equal(appliedCursor.id, "post-1");
});

test("getExplore deduplicates repost wrappers and originals while advancing cursor", async () => {
  const original = postFixture({
    id: "orig-1",
    authorId: "author-1",
    author: activeAuthor("author-1"),
    content: "Bài gốc",
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    createdAt: new Date("2026-12-19T08:00:00Z"),
  });
  const repost1 = postFixture({
    id: "rep-1",
    authorId: "author-2",
    author: activeAuthor("author-2"),
    content: null,
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    repostOfId: original.id,
    repostOf: original,
    createdAt: new Date("2026-12-19T10:00:00Z"),
  });
  const repost2 = postFixture({
    id: "rep-2",
    authorId: "author-3",
    author: activeAuthor("author-3"),
    content: null,
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    repostOfId: original.id,
    repostOf: original,
    createdAt: new Date("2026-12-19T09:00:00Z"),
  });
  const overflow = postFixture({
    id: "next-1",
    authorId: "author-1",
    author: activeAuthor("author-1"),
    content: "Trang sau",
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    createdAt: new Date("2026-12-19T07:00:00Z"),
  });
  const repo = {
    listExplorePosts: async () => [repost1, repost2, original, overflow],
    findViewerMarks: async () => ({ likes: [], reposts: [], bookmarks: [] }),
  };
  const service = new PostsService(
    stub<NonNullable<ConstructorParameters<typeof PostsService>[0]>>(repo),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const page = await service.getExplore({ limit: 3 });
  assert.deepEqual(
    page.items.map((item) => item.id),
    ["rep-1"],
  );
  assert.ok(page.nextCursor);
});
