import { legacyPrisma, stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { Temporal } from "@js-temporal/polyfill";
import { BadRequestException, ForbiddenException } from "@nestjs/common";
import type { EventEmitter2 } from "@nestjs/event-emitter";
import type { PrismaService } from "../../prisma/prisma.service.js";
import type { MediaService } from "../media/media.service.js";
import { UsersRepository } from "../users/users.repository.js";
import { UsersService } from "../users/users.service.js";
import type { ActivePostResponseDto, ResponsePost } from "./dto/post-response.dto.js";
import { activeAuthor, createPostsService, postFixture } from "./posts.fixtures.js";
import { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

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
