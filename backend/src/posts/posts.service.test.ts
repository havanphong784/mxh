import { legacyPrisma, required, stub } from "../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { test } from "node:test";
import { Temporal } from "@js-temporal/polyfill";
import { BadRequestException, ForbiddenException } from "@nestjs/common";
import type { EventEmitter2 } from "@nestjs/event-emitter";
import { MediaService } from "../media/media.service.js";
import type { PrismaService } from "../prisma/prisma.service.js";
import { UsersRepository } from "../users/users.repository.js";
import { UsersService } from "../users/users.service.js";
import type { ActivePostResponseDto, ResponsePost } from "./dto/post-response.dto.js";
import { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

function createPostsService(
  prisma: PrismaService,
  media: MediaService,
  events: EventEmitter2,
): PostsService {
  const users = new UsersService(new UsersRepository(prisma), media, events);
  return new PostsService(new PostsRepository(prisma), media, events, users);
}

const activeAuthor = (id: string) => ({
  id,
  username: id,
  displayName: id,
  avatarUrl: null,
  bio: null,
  isActive: true,
  isEmailVerified: true,
});

const postFixture = (overrides: Partial<ResponsePost>): ResponsePost => ({
  id: "reply-id",
  authorId: "reply-author",
  author: activeAuthor("reply-author"),
  content: "reply",
  visibility: "FOLLOWERS",
  parentId: "root-id",
  rootId: "root-id",
  repostOfId: null,
  quotedPostId: null,
  quotedPost: null,
  isDeleted: false,
  editedAt: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  media: [],
  likeCount: 0,
  replyCount: 0,
  repostCount: 0,
  quoteCount: 0,
  bookmarkCount: 0,
  ...overrides,
});

test("post creation persists through PostsRepository before emitting its event", async () => {
  const actions: string[] = [];
  const post = postFixture({
    id: "created-post",
    parentId: null,
    rootId: null,
    visibility: "PUBLIC",
  });
  const repository = {
    async createPostWithMedia() {
      actions.push("create");
      return post;
    },
  };
  const users = { async ensureActiveUser() {} };
  const events = {
    emit() {
      actions.push("event");
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>(events),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  const result = await service.createPost("reply-author", { content: "reply" });
  assert.equal(result.id, "created-post");
  assert.deepEqual(actions, ["create", "event"]);
});

for (const [name, marked, visibility] of [
  ["update_response_preserves_viewer_marks", true, "PUBLIC"],
  ["update_response_without_marks_remains_false", false, "PUBLIC"],
  ["update_visibility_response_matches_authenticated_detail", true, "PRIVATE"],
] as const) {
  test(name, async () => {
    let post = postFixture({
      id: "edited",
      authorId: "author-id",
      parentId: null,
      rootId: null,
      visibility: "PUBLIC",
    });
    const mark = marked ? [{ postId: "edited" }] : [];
    const marks = { likes: mark, reposts: mark, bookmarks: mark };
    const writes: string[] = [];
    const repository = {
      async findByIdWithAuthorAndMedia() {
        return post;
      },
      async findByIdForResponse() {
        return post;
      },
      async findViewerMarks(viewerId: string, postIds: string[]) {
        assert.equal(viewerId, "author-id");
        assert.deepEqual(postIds, ["edited"]);
        return marks;
      },
      async updatePostAndReplies(
        id: string,
        payload: Record<string, unknown>,
        nextVisibility?: string,
      ) {
        assert.equal(id, "edited");
        assert.equal(nextVisibility, visibility);
        writes.push("post-update");
        post = { ...post, ...payload };
      },
    };
    const service = new PostsService(
      repository as unknown as PostsRepository,
      {} as MediaService,
      {} as EventEmitter2,
      { async ensureActiveUser() {} } as unknown as UsersService,
    );
    const before = structuredClone(marks);
    const updated = await service.updatePost("edited", "author-id", {
      content: "edited content",
      visibility,
    });
    const detail = await service.getPostById("edited", "author-id");
    assert.equal(updated.isDeleted, false);
    assert.equal(detail.isDeleted, false);
    if (!("interactions" in updated) || !("interactions" in detail))
      throw new Error("Expected active post");
    assert.deepEqual(updated.interactions, {
      isLiked: marked,
      isReposted: marked,
      isBookmarked: marked,
    });
    assert.deepEqual(updated, detail);
    assert.equal(updated.visibility, visibility);
    assert.deepEqual(writes, ["post-update"]);
    assert.deepEqual(marks, before);
  });
}

test("post editing reads and writes through PostsRepository", async () => {
  const post = postFixture({
    id: "post-id",
    authorId: "author-id",
    parentId: null,
    rootId: null,
    content: "old",
  });
  let updatedContent: string | undefined;
  const repository = {
    async findByIdWithAuthorAndMedia() {
      return post;
    },
    async updatePostAndReplies(_id: string, payload: { content?: string }) {
      updatedContent = payload.content;
    },
    async findByIdForResponse() {
      return { ...post, content: updatedContent };
    },
    async findViewerMarks() {
      return { likes: [], reposts: [], bookmarks: [] };
    },
  };
  const users = { async ensureActiveUser() {} };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  const result = await service.updatePost("post-id", "author-id", { content: "new" });
  assert.equal((result as ActivePostResponseDto).content, "new");
});

test("post detail reads viewer marks through PostsRepository", async () => {
  const post = postFixture({
    id: "post-id",
    authorId: "author-id",
    author: activeAuthor("author-id"),
    parentId: null,
    rootId: null,
    visibility: "PUBLIC",
  });
  const repository = {
    async findByIdForResponse() {
      return post;
    },
    async findViewerMarks() {
      return { likes: [{ postId: "post-id" }], reposts: [], bookmarks: [] };
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const result = await service.getPostById("post-id", "viewer-id");
  assert.equal(result.id, "post-id");
  assert.equal((result as ActivePostResponseDto).interactions.isLiked, true);
});

test("post deletion commits through PostsRepository", async () => {
  const post = postFixture({
    id: "post-id",
    authorId: "author-id",
    media: [],
    parentId: null,
    rootId: null,
  });
  let deleted = false;
  const repository = {
    async findByIdWithMedia() {
      return post;
    },
    async deletePostRecord() {
      deleted = true;
    },
  };
  const users = { async ensureActiveUser() {} };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  assert.deepEqual(await service.deletePost("post-id", "author-id"), {
    message: "Xóa bài viết thành công",
    id: "post-id",
  });
  assert.equal(deleted, true);
});

test("reply pagination reads through PostsRepository", async () => {
  const root = postFixture({ id: "root-id", parentId: null, rootId: null, visibility: "PUBLIC" });
  const reply = postFixture({
    id: "reply-id",
    parentId: "root-id",
    rootId: "root-id",
    visibility: "PUBLIC",
  });
  const repository = {
    async findByIdWithAuthor() {
      return root;
    },
    async listReplies() {
      return [reply];
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const page = await service.getReplies("root-id", { limit: 20 });
  assert.equal(page.items[0].id, "reply-id");
});

test("ancestor traversal loads the full chain in one repository batch", async () => {
  const child = postFixture({ id: "child-id", parentId: "root-id", rootId: "root-id" });
  const root = postFixture({ id: "root-id", parentId: null, rootId: null, visibility: "PUBLIC" });
  let ancestorBatchCalls = 0;
  const repository = {
    async findById() {
      return child;
    },
    async findAncestorsForResponse(id: string, maxDepth: number) {
      ancestorBatchCalls++;
      assert.equal(id, "child-id");
      assert.equal(maxDepth, 20);
      return [root];
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  const result = await service.getAncestors("child-id");
  assert.equal(result.ancestors[0].id, "root-id");
  assert.equal(ancestorBatchCalls, 1);
});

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

test("bookmark pagination reads references and posts through PostsRepository", async () => {
  const post = postFixture({ id: "post-id", parentId: null, rootId: null, visibility: "PUBLIC" });
  const repository = {
    async findManyWithAuthors() {
      return [];
    },
    async listMarkedPostReferences() {
      return [{ postId: "post-id", createdAt: new Date() }];
    },
    async findPostsByIdsForResponse() {
      return [post];
    },
    async findSecondaryMarks() {
      return { likes: [], bookmarks: [], reposts: [] };
    },
  };
  const users = {
    async ensureActiveUser() {},
    async getFollowedIds() {
      return [];
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>(users),
  );

  const result = await service.getBookmarks("viewer-id", { limit: 20 });
  assert.equal(result.items[0].id, "post-id");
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

test("post media are inserted together and an empty list does not insert", async () => {
  for (const size of [0, 1, 10]) {
    const media = Array.from({ length: size }, (_, order) => ({
      publicId: `asset-${order}`,
      url: `https://example.test/${order}`,
      type: "IMAGE" as const,
      width: 640,
      height: 480,
      duration: null,
      order,
    }));
    let writes = 0;
    const query = {
      include() {
        return query;
      },
      first: async () => ({ id: "post-id" }),
    };
    const transactionFixture2 = {
      orm: {
        public: {
          Post: { create: async () => ({ id: "post-id" }), where: () => query },
          PostMedia: {
            createAndCount: async (rows: unknown[]) => {
              writes++;
              assert.deepEqual(
                rows,
                media.map((item) => ({ postId: "post-id", ...item })),
              );
              return rows.length;
            },
          },
        },
      },
    };
    const repository = new PostsRepository(
      legacyPrisma({
        client: {
          transaction: async (callback: (tx: typeof transactionFixture2) => Promise<unknown>) =>
            callback(transactionFixture2),
        },
      }),
    );
    await repository.createPostWithMedia({
      authorId: "author-id",
      content: "post",
      visibility: "PUBLIC",
      parentId: null,
      rootId: null,
      quotedPostId: null,
      media,
    });
    assert.equal(writes, size > 0 ? 1 : 0);
  }
});

test("a follower of the reply author cannot read a reply in another author's followers-only thread", async () => {
  const root = postFixture({
    id: "root-id",
    authorId: "root-author",
    author: activeAuthor("root-author"),
    parentId: null,
    rootId: null,
  });
  const reply = postFixture({});
  const followedAuthorIds = new Set(["reply-author"]);
  const followFilters: Record<string, string> = {};

  const followQuery = {
    where(
      callback: (fields: {
        followerId: { eq(value: string): string };
        followingId: { eq(value: string): string };
      }) => unknown,
    ) {
      callback({
        followerId: { eq: (value: string) => (followFilters.followerId = value) },
        followingId: { eq: (value: string) => (followFilters.followingId = value) },
      });
      return this;
    },
    async first() {
      return followFilters.followerId === "viewer-id" &&
        followedAuthorIds.has(followFilters.followingId)
        ? { followerId: "viewer-id", followingId: followFilters.followingId }
        : null;
    },
  };
  const postQuery = {
    include() {
      return this;
    },
    async first() {
      return root;
    },
  };
  const prisma = {
    client: {
      orm: {
        public: {
          Post: { where: () => postQuery },
          Follow: followQuery,
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  assert.equal(await service.canView(reply, "viewer-id"), false);
});

test("a reply author cannot override the root thread visibility", async () => {
  const reply = postFixture({});
  const postQuery = {
    include() {
      return this;
    },
    async first() {
      return reply;
    },
    async update() {
      return reply;
    },
  };
  const userQuery = {
    where() {
      return this;
    },
    async first() {
      return activeAuthor("reply-author");
    },
  };
  const prisma = {
    client: {
      orm: {
        public: {
          User: userQuery,
          Post: { where: () => postQuery },
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  await assert.rejects(
    service.updatePost("reply-id", "reply-author", { visibility: "PUBLIC" }),
    BadRequestException,
  );
});

test("changing root visibility propagates to every reply in the thread", async () => {
  const rows = [
    postFixture({
      id: "root-id",
      authorId: "root-author",
      author: activeAuthor("root-author"),
      parentId: null,
      rootId: null,
      visibility: "PUBLIC",
    }),
    postFixture({
      id: "direct-reply",
      parentId: "root-id",
      rootId: "root-id",
      visibility: "PUBLIC",
    }),
    postFixture({
      id: "nested-reply",
      parentId: "direct-reply",
      rootId: "root-id",
      visibility: "PUBLIC",
    }),
  ];

  const postTable = {
    where(
      condition: { id: string } | ((fields: { rootId: { eq(value: string): unknown } }) => unknown),
    ) {
      let matches: (row: ResponsePost) => boolean;
      if (typeof condition === "function") {
        let rootId: string | undefined;
        condition({ rootId: { eq: (value: string) => (rootId = value) } });
        matches = (row) => row.rootId === rootId;
      } else {
        matches = (row) => row.id === condition.id;
      }

      const query = {
        include() {
          return query;
        },
        async first() {
          return rows.find(matches) ?? null;
        },
        async update(payload: Record<string, unknown>) {
          const row = rows.find(matches);
          if (row) Object.assign(row, payload);
        },
        async updateAndCount(payload: Record<string, unknown>) {
          const matched = rows.filter(matches);
          matched.forEach((row) => void Object.assign(row, payload));
          return matched.length;
        },
      };
      return query;
    },
  };
  const userQuery = {
    where() {
      return this;
    },
    async first() {
      return activeAuthor("root-author");
    },
  };
  const transactionOrm3 = { public: { User: userQuery, Post: postTable } };
  const transactionFixture3 = { orm: transactionOrm3 };
  const client = {
    orm: transactionOrm3,
    async transaction(callback: (tx: typeof transactionFixture3) => Promise<unknown>) {
      return callback(transactionFixture3);
    },
  };
  const prisma = legacyPrisma({ client });
  const repository = new PostsRepository(prisma);
  repository.findViewerMarks = async () => ({ likes: [], reposts: [], bookmarks: [] });
  const service = new PostsService(
    repository,
    {} as MediaService,
    {} as EventEmitter2,
    new UsersService(new UsersRepository(prisma), {} as MediaService, {} as EventEmitter2),
  );

  await service.updatePost("root-id", "root-author", { visibility: "PRIVATE" });

  assert.deepEqual(
    rows.map((row) => ({ id: row.id, visibility: row.visibility })),
    [
      { id: "root-id", visibility: "PRIVATE" },
      { id: "direct-reply", visibility: "PRIVATE" },
      { id: "nested-reply", visibility: "PRIVATE" },
    ],
  );
});

test("a deleted followers-only root still protects its replies", async () => {
  const root = postFixture({
    id: "root-id",
    authorId: "root-author",
    author: activeAuthor("root-author"),
    content: null,
    parentId: null,
    rootId: null,
    isDeleted: true,
  });
  const reply = postFixture({ id: "reply-id", parentId: "root-id", rootId: "root-id" });
  const postTable = {
    where(condition: { id: string } | ((fields: unknown) => unknown)) {
      const query = {
        include() {
          return query;
        },
        orderBy() {
          return query;
        },
        limit() {
          return query;
        },
        async first() {
          return typeof condition === "object" && condition.id === "root-id" ? root : null;
        },
        async all() {
          return [reply];
        },
      };
      return query;
    },
  };
  const prisma = { client: { orm: { public: { Post: postTable } } } };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  await assert.rejects(service.getReplies("root-id", { limit: 20 }, undefined), ForbiddenException);
});

test("a deleted followers-only root still protects the ancestor chain", async () => {
  const root = postFixture({
    id: "root-id",
    authorId: "root-author",
    author: activeAuthor("root-author"),
    content: null,
    parentId: null,
    rootId: null,
    isDeleted: true,
  });
  const reply = postFixture({ id: "reply-id", parentId: "root-id", rootId: "root-id" });
  const repository = {
    async findById() {
      return reply;
    },
    async findAncestorsForResponse() {
      return [root];
    },
  };
  const service = new PostsService(
    repository as unknown as PostsRepository,
    stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
    stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
  );

  await assert.rejects(service.getAncestors("reply-id", undefined), ForbiddenException);
});

test("a quote stops exposing the original post after it becomes private", () => {
  const quotedPost = postFixture({
    id: "quoted-id",
    authorId: "quoted-author",
    author: activeAuthor("quoted-author"),
    content: "private content",
    visibility: "PRIVATE",
    parentId: null,
    rootId: null,
  });
  const quote = postFixture({
    id: "quote-id",
    visibility: "PUBLIC",
    quotedPostId: "quoted-id",
    quotedPost,
    parentId: null,
    rootId: null,
  });
  const service = createPostsService(
    stub<PrismaService>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const response = service.toPostResponse(quote) as ActivePostResponseDto;

  assert.equal(response.quotedPost, null);
  assert.equal(response.isQuotedPostDeleted, true);
});

test("a deleted reply keeps its reply count so descendants can be opened", () => {
  const deletedReply = postFixture({ id: "deleted-reply", isDeleted: true, replyCount: 2 });
  const service = createPostsService(
    stub<PrismaService>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  assert.deepEqual(service.toPostResponse(deletedReply), {
    id: "deleted-reply",
    isDeleted: true,
    createdAt: deletedReply.createdAt,
    replyCount: 2,
  });
});

test("a pure repost response embeds the original public post", () => {
  const original = postFixture({
    id: "original-id",
    authorId: "original-author",
    author: activeAuthor("original-author"),
    content: "original content",
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    media: [
      {
        id: "media-id",
        publicId: "mxh/original-author/posts/media-id",
        url: "https://example.com/media.jpg",
        type: "IMAGE",
        width: 100,
        height: 100,
        duration: null,
        order: 0,
      },
    ],
  });
  const repost = postFixture({
    id: "repost-id",
    authorId: "reposter-id",
    author: activeAuthor("reposter-id"),
    content: null,
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    repostOfId: original.id,
    repostOf: original,
  });
  const service = createPostsService(
    stub<PrismaService>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const response = service.toPostResponse(repost) as ActivePostResponseDto;
  const embedded = response.repostOf as ActivePostResponseDto;

  assert.equal(response.repostOf?.id, "original-id");
  assert.equal(embedded.content, "original content");
  assert.equal(embedded.author.username, "original-author");
  assert.deepEqual(embedded.media, [
    {
      id: "media-id",
      publicId: "mxh/original-author/posts/media-id",
      url: "https://example.com/media.jpg",
      type: "IMAGE",
      width: 100,
      height: 100,
      duration: null,
      order: 0,
    },
  ]);
});

test("updating a pure repost reloads the embedded original post", async () => {
  let updatePayload: Record<string, unknown> | undefined;
  const original = postFixture({
    id: "original-id",
    authorId: "original-author",
    author: activeAuthor("original-author"),
    content: "original content",
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
  });
  const repost = postFixture({
    id: "repost-id",
    authorId: "reposter-id",
    author: activeAuthor("reposter-id"),
    content: null,
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    repostOfId: original.id,
    repostOf: undefined,
  });
  const postTable = {
    where() {
      let includeRepost = false;
      const relationQuery = {
        include() {
          return relationQuery;
        },
      };
      const query = {
        include(name: string, refine?: (relation: typeof relationQuery) => unknown) {
          if (name === "repostOf") {
            includeRepost = true;
            refine?.(relationQuery);
          }
          return query;
        },
        async first() {
          return {
            ...repost,
            repostOf: includeRepost ? original : undefined,
          };
        },
        async update(payload: Record<string, unknown>) {
          updatePayload = payload;
          Object.assign(repost, payload);
        },
      };
      return query;
    },
  };
  const userTable = {
    where() {
      return this;
    },
    async first() {
      return activeAuthor("reposter-id");
    },
  };
  const transactionOrm4 = { public: { User: userTable, Post: postTable } };
  const transactionFixture4 = { orm: transactionOrm4 };
  const client = {
    orm: transactionOrm4,
    async transaction(callback: (tx: typeof transactionFixture4) => Promise<unknown>) {
      return callback(transactionFixture4);
    },
  };
  const prisma = legacyPrisma({ client });
  const repository = new PostsRepository(prisma);
  repository.findViewerMarks = async () => ({ likes: [], reposts: [], bookmarks: [] });
  const service = new PostsService(
    repository,
    {} as MediaService,
    {} as EventEmitter2,
    new UsersService(new UsersRepository(prisma), {} as MediaService, {} as EventEmitter2),
  );

  const response = (await service.updatePost(
    "repost-id",
    "reposter-id",
    {},
  )) as ActivePostResponseDto;

  assert.equal(response.repostOf?.id, "original-id");
  assert.ok(updatePayload?.editedAt instanceof Temporal.Instant);
});

test("bookmarks no longer return a followers-only post after the user unfollows its author", async () => {
  const viewer = activeAuthor("viewer-id");
  const restrictedPost = postFixture({
    id: "restricted-id",
    authorId: "root-author",
    author: activeAuthor("root-author"),
    parentId: null,
    rootId: null,
  });
  let postQueryCount = 0;
  let requestedBookmarkLimit = 0;
  const prisma = {
    client: {
      orm: {
        public: {
          User: {
            where() {
              return this;
            },
            async first() {
              return viewer;
            },
          },
          PostBookmark: {
            where() {
              const query = {
                orderBy() {
                  return query;
                },
                offset() {
                  return query;
                },
                limit(value: number) {
                  requestedBookmarkLimit = value;
                  return query;
                },
                async all() {
                  return [{ userId: "viewer-id", postId: "restricted-id" }];
                },
                async aggregate() {
                  return { total: 1 };
                },
              };
              return query;
            },
          },
          Post: {
            where() {
              postQueryCount += 1;
              const query = {
                where() {
                  return query;
                },
                include() {
                  return query;
                },
                async all() {
                  return postQueryCount === 1 ? [restrictedPost] : [];
                },
              };
              return query;
            },
          },
          PostLike: {
            where() {
              const query = {
                where() {
                  return query;
                },
                async all() {
                  return [];
                },
              };
              return query;
            },
          },
          Follow: {
            where() {
              const query = {
                where() {
                  return query;
                },
                async all() {
                  return [];
                },
                async first() {
                  return null;
                },
              };
              return query;
            },
          },
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const response = await service.getBookmarks("viewer-id", { limit: 20 });

  assert.deepEqual(response.items, []);
  assert.equal(response.nextCursor, null);
  assert.ok(requestedBookmarkLimit > 0 && requestedBookmarkLimit <= 100);
});

test("bookmark pages skip inaccessible posts without losing later accessible posts", async () => {
  const bookmarks = [
    { userId: "viewer", postId: "first", createdAt: Temporal.Instant.from("2026-01-03T00:00:00Z") },
    {
      userId: "viewer",
      postId: "hidden",
      createdAt: Temporal.Instant.from("2026-01-02T00:00:00Z"),
    },
    { userId: "viewer", postId: "last", createdAt: Temporal.Instant.from("2026-01-01T00:00:00Z") },
  ];
  const posts = [
    postFixture({ id: "first", parentId: null, rootId: null, visibility: "PUBLIC" }),
    postFixture({ id: "hidden", parentId: null, rootId: null, visibility: "PRIVATE" }),
    postFixture({ id: "last", parentId: null, rootId: null, visibility: "PUBLIC" }),
  ];
  const requestedLimits: number[] = [];
  const bookmarkTable = {
    where() {
      let cursor: { createdAt: Temporal.Instant; postId: string } | null = null;
      let limit = Infinity;
      const query = {
        where() {
          return query;
        },
        orderBy() {
          return query;
        },
        cursor(value: typeof cursor) {
          cursor = value;
          return query;
        },
        limit(value: number) {
          limit = value;
          requestedLimits.push(value);
          return query;
        },
        async all() {
          const available = cursor
            ? bookmarks.filter(
                (item) =>
                  item.createdAt.epochMilliseconds < required(cursor).createdAt.epochMilliseconds,
              )
            : bookmarks;
          return available.slice(0, limit);
        },
      };
      return query;
    },
  };
  const postTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        include() {
          return query;
        },
        async all() {
          return posts;
        },
      };
      return query;
    },
  };
  const prisma = {
    client: {
      orm: {
        public: {
          User: {
            where() {
              return {
                async first() {
                  return activeAuthor("viewer");
                },
              };
            },
          },
          PostBookmark: bookmarkTable,
          Post: postTable,
          PostLike: {
            where() {
              return {
                where() {
                  return this;
                },
                async all() {
                  return [];
                },
              };
            },
          },
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const firstPage = await service.getBookmarks("viewer", { limit: 1 });
  const secondPage = await service.getBookmarks("viewer", {
    limit: 1,
    cursor: required(firstPage.nextCursor),
  });

  assert.deepEqual(
    firstPage.items.map((item) => item.id),
    ["first"],
  );
  assert.ok(firstPage.nextCursor);
  assert.deepEqual(
    secondPage.items.map((item) => item.id),
    ["last"],
  );
  assert.equal(secondPage.nextCursor, null);
  assert.ok(requestedLimits.every((value) => value <= 100));
});

test("liked posts return viewable posts with active like state", async () => {
  const likedPost = postFixture({
    id: "liked-post",
    parentId: null,
    rootId: null,
    visibility: "PUBLIC",
  });
  const marker = {
    userId: "viewer",
    postId: "liked-post",
    createdAt: Temporal.Instant.from("2026-01-02T00:00:00Z"),
  };
  const likeTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        orderBy() {
          return query;
        },
        limit() {
          return query;
        },
        async all() {
          return [marker];
        },
      };
      return query;
    },
  };
  const postTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        include() {
          return query;
        },
        async all() {
          return [likedPost];
        },
      };
      return query;
    },
  };
  const prisma = {
    client: {
      orm: {
        public: {
          User: {
            where() {
              return {
                async first() {
                  return activeAuthor("viewer");
                },
              };
            },
          },
          PostLike: likeTable,
          PostBookmark: {
            where() {
              return {
                where() {
                  return this;
                },
                async all() {
                  return [];
                },
              };
            },
          },
          Post: postTable,
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const response = await service.getLikedPosts("viewer", { limit: 20 });
  assert.deepEqual(
    response.items.map((item) => item.id),
    ["liked-post"],
  );
  assert.equal((response.items[0] as ActivePostResponseDto).interactions.isLiked, true);
  assert.equal((response.items[0] as ActivePostResponseDto).interactions.isBookmarked, false);
  assert.equal(response.nextCursor, null);
});

test("bookmarks bound scanning when many saved posts are inaccessible", async () => {
  const bookmarks = Array.from({ length: 61 }, (_, index) => ({
    userId: "viewer",
    postId: `post-${index}`,
    createdAt: Temporal.Instant.fromEpochMilliseconds(61 - index),
  }));
  const posts = bookmarks.map((bookmark, index) =>
    postFixture({
      id: bookmark.postId,
      authorId: "another-user",
      author: activeAuthor("another-user"),
      parentId: null,
      rootId: null,
      visibility: index === 60 ? "PUBLIC" : "PRIVATE",
    }),
  );
  let reads = 0;
  const bookmarkTable = {
    where() {
      let cursor: { createdAt: Temporal.Instant } | null = null;
      let limit = 0;
      const query = {
        orderBy() {
          return query;
        },
        cursor(value: typeof cursor) {
          cursor = value;
          return query;
        },
        limit(value: number) {
          limit = value;
          return query;
        },
        async all() {
          reads += 1;
          const remaining = cursor
            ? bookmarks.filter(
                (bookmark) =>
                  bookmark.createdAt.epochMilliseconds <
                  required(cursor).createdAt.epochMilliseconds,
              )
            : bookmarks;
          return remaining.slice(0, limit);
        },
      };
      return query;
    },
  };
  const postTable = {
    where() {
      const query = {
        where() {
          return query;
        },
        include() {
          return query;
        },
        async all() {
          return posts;
        },
      };
      return query;
    },
  };
  const prisma = {
    client: {
      orm: {
        public: {
          User: {
            where() {
              return {
                async first() {
                  return activeAuthor("viewer");
                },
              };
            },
          },
          PostBookmark: bookmarkTable,
          Post: postTable,
          PostLike: {
            where() {
              return {
                where() {
                  return this;
                },
                async all() {
                  return [];
                },
              };
            },
          },
        },
      },
    },
  };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  const firstPage = await service.getBookmarks("viewer", { limit: 1 });
  assert.equal(reads, 3);
  assert.deepEqual(firstPage.items, []);
  assert.ok(firstPage.nextCursor);

  const secondPage = await service.getBookmarks("viewer", {
    limit: 1,
    cursor: required(firstPage.nextCursor),
  });
  assert.deepEqual(
    secondPage.items.map((item) => item.id),
    ["post-60"],
  );
  assert.equal(secondPage.nextCursor, null);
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

test("a text-only post cannot be edited into an empty post", async () => {
  const post = postFixture({ content: "existing text", media: [] });
  const postQuery = {
    async update() {
      return post;
    },
    include() {
      return this;
    },
    async first() {
      return post;
    },
  };
  const userQuery = {
    where() {
      return this;
    },
    async first() {
      return activeAuthor("reply-author");
    },
  };
  const transactionOrm5 = { public: { User: userQuery, Post: { where: () => postQuery } } };
  const transactionFixture5 = { orm: transactionOrm5 };
  const client = {
    orm: transactionOrm5,
    async transaction(callback: (tx: typeof transactionFixture5) => Promise<unknown>) {
      return callback(transactionFixture5);
    },
  };
  const prisma = { client };
  const service = createPostsService(
    legacyPrisma(prisma),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>({}),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({}),
  );

  await assert.rejects(
    service.updatePost("reply-id", "reply-author", { content: "   " }),
    BadRequestException,
  );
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

for (const visibility of ["PRIVATE", "FOLLOWERS"] as const) {
  for (const action of ["quote", "repost"] as const) {
    test(`${action} rejects a stale public reply in a ${visibility} thread, even for the root owner`, async () => {
      const root = postFixture({
        id: "root",
        authorId: "owner",
        author: activeAuthor("owner"),
        parentId: null,
        rootId: null,
        visibility,
      });
      const reply = postFixture({ id: "reply", rootId: "root", visibility: "PUBLIC" });
      const repository = {
        findById: async () => reply,
        findByIdWithAuthor: async (id: string) => (id === "root" ? root : reply),
        findRepost: async () => null,
        createRepostAndIncrement: async () => assert.fail("Must not create a public repost"),
        createPostWithMedia: async () => assert.fail("Must not create a public quote"),
      };
      const service = new PostsService(
        repository as unknown as PostsRepository,
        stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
        stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
        stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({
          ensureActiveUser: async () => {},
        }),
      );
      await assert.rejects(
        action === "quote"
          ? service.createPost("owner", { content: "Quote", quotedPostId: "reply" })
          : service.repost("reply", "owner"),
        ForbiddenException,
      );
    });
  }
}

for (const visibility of ["PRIVATE", "FOLLOWERS"] as const) {
  test(`embedded quote and repost hide a public reply whose root is ${visibility}`, () => {
    const original = postFixture({
      id: "reply",
      visibility: "PUBLIC",
      rootId: "root",
      root: postFixture({ id: "root", parentId: null, rootId: null, visibility }),
    });
    const quote = postFixture({
      id: "quote",
      rootId: null,
      parentId: null,
      visibility: "PUBLIC",
      quotedPostId: original.id,
      quotedPost: original,
    });
    const service = new PostsService(
      stub<NonNullable<ConstructorParameters<typeof PostsService>[0]>>({}),
      stub<NonNullable<ConstructorParameters<typeof PostsService>[1]>>({}),
      stub<NonNullable<ConstructorParameters<typeof PostsService>[2]>>({}),
      stub<NonNullable<ConstructorParameters<typeof PostsService>[3]>>({}),
    );
    const quoted = service.toPostResponse(quote) as ActivePostResponseDto;
    assert.equal(quoted.quotedPost, null);
    const reposted = service.toPostResponse({
      ...quote,
      quotedPostId: null,
      quotedPost: null,
      repostOfId: original.id,
      repostOf: original,
    }) as ActivePostResponseDto;
    assert.equal(reposted.repostOf, null);
  });
}

test("the same Cloudinary asset cannot be attached more than once", async () => {
  const previousSecret = process.env.CLOUDINARY_API_SECRET;
  const previousCloud = process.env.CLOUDINARY_CLOUD_NAME;
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  const publicId = "mxh/user-id/posts/asset-id";
  const version = "123";
  const signature = crypto
    .createHash("sha1")
    .update(`public_id=${publicId}&version=${version}test-secret`)
    .digest("hex");
  const media = {
    publicId,
    version,
    signature,
    type: "IMAGE" as const,
    order: 0,
  };
  const createdPost = postFixture({
    id: "created-id",
    authorId: "user-id",
    author: activeAuthor("user-id"),
    content: "post",
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
  });
  const postQuery = {
    include() {
      return this;
    },
    async first() {
      return createdPost;
    },
  };
  const transactionOrm8 = {
    public: {
      User: { where: () => ({ first: async () => activeAuthor("user-id") }) },
      Post: { create: async () => createdPost, where: () => postQuery },
      PostMedia: { create: async () => ({}) },
    },
  };
  const transactionFixture8 = { orm: transactionOrm8, execute: async () => 1 };
  const client = {
    orm: transactionOrm8,
    async transaction(callback: (tx: typeof transactionFixture8) => Promise<unknown>) {
      return callback(transactionFixture8);
    },
  };
  const service = createPostsService(
    legacyPrisma({ client }),
    stub<NonNullable<Parameters<typeof createPostsService>[1]>>(new MediaService()),
    stub<NonNullable<Parameters<typeof createPostsService>[2]>>({ emit() {} }),
  );

  try {
    await assert.rejects(
      service.createPost("user-id", { content: "post", media: [media, { ...media, order: 1 }] }),
      BadRequestException,
    );
  } finally {
    if (previousSecret === undefined) delete process.env.CLOUDINARY_API_SECRET;
    else process.env.CLOUDINARY_API_SECRET = previousSecret;
    if (previousCloud === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
    else process.env.CLOUDINARY_CLOUD_NAME = previousCloud;
  }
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
