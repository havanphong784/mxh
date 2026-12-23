import type { Temporal } from "@js-temporal/polyfill";
import type { PostsRepository } from "./posts.repository.js";

/** Projections are derived from the query that actually loads each relation. */
export type PostRecord = NonNullable<Awaited<ReturnType<PostsRepository["findById"]>>>;
export type PostWithAuthor = NonNullable<
  Awaited<ReturnType<PostsRepository["findByIdWithAuthor"]>>
>;
export type PostForResponse = NonNullable<
  Awaited<ReturnType<PostsRepository["findByIdForResponse"]>>
>;
export type PostVisibility = PostRecord["visibility"];
export type PostUpdate = {
  editedAt?: Temporal.Instant;
  content?: string | null;
  visibility?: PostVisibility;
};
export type PostCounters = Pick<
  PostRecord,
  "likeCount" | "bookmarkCount" | "repostCount" | "quoteCount" | "replyCount"
>;
export type PostAccessSource = Pick<PostRecord, "authorId" | "rootId" | "visibility"> & {
  author?: Pick<PostWithAuthor["author"], "isActive" | "isEmailVerified"> | null;
};
export type MarkReference = { createdAt: Temporal.Instant; postId: string };
