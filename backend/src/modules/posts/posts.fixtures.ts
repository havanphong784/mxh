import "reflect-metadata";
import type { EventEmitter2 } from "@nestjs/event-emitter";
import type { PrismaService } from "../../prisma/prisma.service.js";
import type { MediaService } from "../media/media.service.js";
import { UsersRepository } from "../users/users.repository.js";
import { UsersService } from "../users/users.service.js";
import type { ResponsePost } from "./dto/post-response.dto.js";
import { PostsRepository } from "./posts.repository.js";
import { PostsService } from "./posts.service.js";

export function createPostsService(
  prisma: PrismaService,
  media: MediaService,
  events: EventEmitter2,
): PostsService {
  const users = new UsersService(new UsersRepository(prisma), media, events);
  return new PostsService(new PostsRepository(prisma), media, events, users);
}

export const activeAuthor = (id: string) => ({
  id,
  username: id,
  displayName: id,
  avatarUrl: null,
  bio: null,
  isActive: true,
  isEmailVerified: true,
});

export const postFixture = (overrides: Partial<ResponsePost>): ResponsePost => ({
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
