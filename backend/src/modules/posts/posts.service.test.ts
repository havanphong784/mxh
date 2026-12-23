import { legacyPrisma, stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { test } from "node:test";
import { BadRequestException } from "@nestjs/common";
import type { EventEmitter2 } from "@nestjs/event-emitter";
import { MediaService } from "../media/media.service.js";
import type { UsersService } from "../users/users.service.js";
import type { ActivePostResponseDto } from "./dto/post-response.dto.js";
import { activeAuthor, createPostsService, postFixture } from "./posts.fixtures.js";
import { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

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
