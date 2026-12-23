import { legacyPrisma, required, stub } from "../../testing/stub.js";
import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { Temporal } from "@js-temporal/polyfill";
import type { ActivePostResponseDto } from "./dto/post-response.dto.js";
import { activeAuthor, createPostsService, postFixture } from "./posts.fixtures.js";
import type { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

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
