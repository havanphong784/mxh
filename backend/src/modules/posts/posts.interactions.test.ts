import { legacyPrisma, stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { activeAuthor, createPostsService, postFixture } from "./posts.fixtures.js";
import type { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

test("liking a post mutates through PostsRepository before notifying the author", async () => {
  const post = postFixture({
    id: "post-id",
    authorId: "author-id",
    author: activeAuthor("author-id"),
    parentId: null,
    rootId: null,
    visibility: "PUBLIC",
  });
  const actions: string[] = [];
  const repository = {
    async findById() {
      return post;
    },
    async findLike() {
      return null;
    },
    async createLikeAndIncrement() {
      actions.push("insert");
    },
  };
  const users = { async ensureActiveUser() {} };
  const events = {
    emit() {
      actions.push("notify");
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>(events),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  assert.deepEqual(await service.likePost("post-id", "viewer-id"), { liked: true, likeCount: 1 });
  assert.deepEqual(actions, ["insert", "notify"]);
});

test("post likes pagination reads through PostsRepository", async () => {
  const post = postFixture({ id: "post-id", parentId: null, rootId: null, visibility: "PUBLIC" });
  const like = {
    user: {
      id: "viewer-id",
      username: "viewer",
      displayName: "Viewer",
      avatarUrl: null,
      bio: null,
    },
    createdAt: new Date(),
  };
  const repository = {
    async findById() {
      return post;
    },
    async listPostLikes() {
      return [like];
    },
    async countPostLikes() {
      return 1;
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const result = await service.getPostLikes("post-id", { page: 1, limit: 20 });
  assert.equal(result.items[0].id, "viewer-id");
});

test("counter reconciliation reads and writes through PostsRepository", async () => {
  const post = postFixture({ id: "post-id", likeCount: 0 });
  let updated = 0;
  const repository = {
    async listPostsForCounterReconciliation() {
      return [post];
    },
    async countPostRelationsForPosts() {
      return new Map([
        [post.id, { likeCount: 1, bookmarkCount: 0, repostCount: 0, quoteCount: 0, replyCount: 0 }],
      ]);
    },
    async updatePostCountersForPosts(updates: unknown[]) {
      updated += updates.length;
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const result = await service.reconcileCounters("post-id");
  assert.equal(result.correctedCount, 1);
  assert.equal(updated, 1);
});

test("counter reconciliation batches changed posts and skips unchanged posts", async () => {
  const counts = { likeCount: 1, bookmarkCount: 0, repostCount: 0, quoteCount: 0, replyCount: 0 };
  const posts = Array.from({ length: 1002 }, (_, index) =>
    postFixture({
      id: `post-${index}`,
      likeCount: index === 1001 ? 1 : 0,
    }),
  );
  const writes: Array<Array<{ postId: string; likeCount: number }>> = [];
  const repository = {
    listPostsForCounterReconciliation: async () => posts,
    countPostRelationsForPosts: async (ids: string[]) => {
      assert.ok(ids.length <= 500);
      return new Map(ids.map((id) => [id, counts]));
    },
    updatePostCountersForPosts: async (updates: (typeof writes)[number]) => {
      writes.push(updates);
    },
  };
  const service = new PostsService(
    stub<NonNullable<ConstructorParameters<typeof PostsService>[0]>>(repository),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );
  const result = await service.reconcileCounters();
  assert.equal(result.totalScanned, 1002);
  assert.equal(result.correctedCount, 1001);
  assert.deepEqual(
    writes.map((batch) => batch.length),
    [500, 500, 1],
  );
  assert.deepEqual(
    writes.flat().map((update) => update.postId),
    posts.slice(0, 1001).map((post) => post.id),
  );
  assert.ok(writes.flat().every((update) => update.likeCount === 1));

  writes.length = 0;
  posts.forEach((post) => {
    post.likeCount = 1;
  });
  assert.equal((await service.reconcileCounters()).correctedCount, 0);
  assert.equal(writes.length, 0);
});

test("concurrent likes are idempotent instead of returning a unique-constraint error", async () => {
  const state = { liked: false, likeCount: 0 };
  let reads = 0;
  let releaseReads!: () => void;
  const bothRead = new Promise<void>((resolve) => {
    releaseReads = resolve;
  });
  const post = postFixture({ id: "post-id", visibility: "PUBLIC", parentId: null, rootId: null });
  const postTable = {
    where() {
      const query = {
        async first() {
          return { ...post, likeCount: state.likeCount };
        },
      };
      return query;
    },
  };
  const postLikeTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        async first() {
          reads += 1;
          if (reads === 2) releaseReads();
          await bothRead;
          return null;
        },
      };
      return query;
    },
    async create() {
      if (state.liked) throw Object.assign(new Error("duplicate key"), { code: "23505" });
      state.liked = true;
    },
  };
  const raw = {
    sql(strings: TemplateStringsArray) {
      return { affectedCount: () => ({ build: () => ({ text: strings.join("?") }) }) };
    },
  };
  const transactionOrm6 = {
    public: {
      User: { where: () => ({ first: async () => activeAuthor("viewer-id") }) },
      Post: postTable,
      PostLike: postLikeTable,
    },
  };
  const transactionFixture6 = {
    orm: transactionOrm6,
    async execute() {
      state.likeCount += 1;
      return 1;
    },
  };
  const client = {
    raw,
    orm: transactionOrm6,
    async transaction(callback: (tx: typeof transactionFixture6) => Promise<unknown>) {
      return callback(transactionFixture6);
    },
  };
  const service = createPostsService(
    legacyPrisma({ client }),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({ emit() {} }),
  );

  const results = await Promise.allSettled([
    service.likePost("post-id", "viewer-id"),
    service.likePost("post-id", "viewer-id"),
  ]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 2);
  assert.deepEqual(state, { liked: true, likeCount: 1 });
});

test("concurrent unlikes decrement the counter only when a like row is deleted", async () => {
  const state = { liked: true, likeCount: 2 };
  let reads = 0;
  let releaseReads!: () => void;
  const bothRead = new Promise<void>((resolve) => {
    releaseReads = resolve;
  });
  const post = postFixture({ id: "post-id", visibility: "PUBLIC", parentId: null, rootId: null });
  const postTable = {
    where() {
      return {
        async first() {
          return { ...post, likeCount: state.likeCount };
        },
      };
    },
  };
  const postLikeTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        async first() {
          reads += 1;
          if (reads === 2) releaseReads();
          await bothRead;
          return { userId: "viewer-id", postId: "post-id" };
        },
        async delete() {
          state.liked = false;
        },
      };
      return query;
    },
  };
  const raw = {
    sql(strings: TemplateStringsArray) {
      return { affectedCount: () => ({ build: () => ({ text: strings.join("?") }) }) };
    },
  };
  const transactionOrm7 = {
    public: {
      User: { where: () => ({ first: async () => activeAuthor("viewer-id") }) },
      Post: postTable,
      PostLike: postLikeTable,
    },
  };
  const transactionFixture7 = {
    orm: transactionOrm7,
    async execute(plan: { text: string }) {
      if (plan.text.includes("DELETE")) {
        if (!state.liked) return { affectedRows: 0 };
        state.liked = false;
        return { affectedRows: 1 };
      }
      state.likeCount = Math.max(0, state.likeCount - 1);
      return { affectedRows: 1 };
    },
  };
  const client = {
    raw,
    orm: transactionOrm7,
    async transaction(callback: (tx: typeof transactionFixture7) => Promise<unknown>) {
      return callback(transactionFixture7);
    },
  };
  const service = createPostsService(
    legacyPrisma({ client }),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  await Promise.all([
    service.unlikePost("post-id", "viewer-id"),
    service.unlikePost("post-id", "viewer-id"),
  ]);

  assert.deepEqual(state, { liked: false, likeCount: 1 });
});
