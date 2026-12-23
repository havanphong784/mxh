import { Temporal } from "@js-temporal/polyfill";
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import type { CursorPaginationDto } from "../../common/dto/cursor-pagination.dto.js";
import type { ExploreQueryDto } from "../../common/dto/explore-query.dto.js";
import type {
  PostCreatedEvent,
  PostLikedEvent,
  PostQuotedEvent,
  PostRepliedEvent,
  PostRepostedEvent,
} from "../../common/events/event-types.js";
import { POST_EVENTS } from "../../common/events/event-types.js";
import { createdCursor, likeCursor, markedCursor } from "../../common/pagination/time-cursor.js";
import { MediaService } from "../media/media.service.js";
import { UsersService } from "../users/users.service.js";
import type { CreatePostDto } from "./dto/create-post.dto.js";
import type { OffsetPaginationDto } from "./dto/offset-pagination.dto.js";
import {
  type PostLikesResponseDto,
  type PostResponseDto,
  PostResponseMapper,
  type ResponsePost,
} from "./dto/post-response.dto.js";
import type { UpdatePostDto } from "./dto/update-post.dto.js";
import type {
  MarkReference,
  PostAccessSource,
  PostForResponse,
  PostUpdate,
  PostWithAuthor,
} from "./post.types.js";
import { PostsRepository } from "./posts.repository.js";
import { reconcileCounters } from "./reconcile-counters.js";

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    @Inject(PostsRepository) private readonly postRepository: PostsRepository,
    @Inject(MediaService) private readonly mediaService: MediaService,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(UsersService) private readonly usersService: UsersService,
  ) {}

  async createPost(userId: string, dto: CreatePostDto) {
    await this.usersService.ensureActiveUser(userId);

    const content = dto.content?.trim();
    const hasMedia = dto.media && dto.media.length > 0;
    if (!content && !hasMedia) {
      throw new BadRequestException("Bài viết phải có nội dung hoặc ít nhất một media item");
    }

    let parentPost: PostWithAuthor | null = null;
    let rootPost: PostWithAuthor | null = null;
    let rootId: string | null = null;
    let quotedPost: PostWithAuthor | null = null;
    let visibility = dto.visibility ?? "PUBLIC";

    if (dto.parentId) {
      parentPost = await this.postRepository.findByIdWithAuthor(dto.parentId);

      if (!parentPost) {
        throw new NotFoundException("Bài viết cha không tồn tại");
      }

      if (parentPost.isDeleted) {
        throw new BadRequestException("Không thể trả lời bài viết đã bị xóa");
      }

      rootId = parentPost.rootId ? parentPost.rootId : parentPost.id;

      rootPost = parentPost.rootId
        ? await this.postRepository.findByIdWithAuthor(rootId)
        : parentPost;

      if (!rootPost) {
        throw new NotFoundException("Không tìm thấy bài viết gốc của cuộc thảo luận");
      }

      const canViewRoot = await this.canView(rootPost, userId);
      if (!canViewRoot) {
        throw new ForbiddenException("Bạn không có quyền tham gia cuộc thảo luận này");
      }

      visibility = rootPost.visibility;
    }

    if (dto.quotedPostId) {
      quotedPost = await this.postRepository.findByIdWithAuthor(dto.quotedPostId);

      if (!quotedPost || quotedPost.isDeleted) {
        throw new BadRequestException("Không thể trích dẫn bài viết không tồn tại hoặc đã bị xóa");
      }

      if (quotedPost.visibility !== "PUBLIC" || !(await this.canView(quotedPost))) {
        throw new ForbiddenException("Chỉ có thể trích dẫn bài viết công khai");
      }
    }

    const verifiedMedia = hasMedia
      ? this.mediaService.verifyMediaItems(userId, dto.media ?? [])
      : [];

    let result: PostResponseDto;
    try {
      const post = await this.postRepository.createPostWithMedia({
        authorId: userId,
        content: content || null,
        visibility,
        parentId: dto.parentId || null,
        rootId: rootId || null,
        quotedPostId: dto.quotedPostId || null,
        media: verifiedMedia,
      });
      if (!post) throw new NotFoundException("Không tìm thấy bài viết vừa tạo");
      result = this.toPostResponse(post);
    } catch (error) {
      if (verifiedMedia.length > 0 && this.isUniqueConstraintError(error)) {
        throw new BadRequestException("Media đã được sử dụng cho một bài viết khác");
      }
      throw error;
    }

    if (dto.parentId && parentPost && parentPost.authorId !== userId) {
      this.eventEmitter.emit(POST_EVENTS.REPLIED, {
        actorId: userId,
        postId: result.id,
        parentId: dto.parentId,
        parentAuthorId: parentPost.authorId,
      } satisfies PostRepliedEvent);
    }

    if (dto.quotedPostId && quotedPost && quotedPost.authorId !== userId) {
      this.eventEmitter.emit(POST_EVENTS.QUOTED, {
        actorId: userId,
        postId: result.id,
        quotedPostId: dto.quotedPostId,
        quotedPostAuthorId: quotedPost.authorId,
      } satisfies PostQuotedEvent);
    }

    if (!dto.parentId && visibility !== "PRIVATE") {
      this.eventEmitter.emit(POST_EVENTS.CREATED, {
        authorId: userId,
        postId: result.id,
        isRootPost: true,
      } satisfies PostCreatedEvent);
    }

    return result;
  }

  async updatePost(postId: string, userId: string, dto: UpdatePostDto) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findByIdWithAuthorAndMedia(postId);

    if (!post || post.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException("Bạn không có quyền chỉnh sửa bài viết này");
    }

    const updatePayload: PostUpdate = {
      editedAt: Temporal.Now.instant(),
    };

    if (dto.content !== undefined) {
      const trimmed = dto.content.trim();
      if (!trimmed && (!post.media || post.media.length === 0) && !post.repostOfId) {
        throw new BadRequestException("Bài viết phải có nội dung hoặc ít nhất một media item");
      }
      updatePayload.content = trimmed || null;
    }

    if (dto.visibility !== undefined) {
      if (post.parentId) {
        throw new BadRequestException(
          "Không thể thay đổi visibility của câu trả lời; câu trả lời kế thừa visibility từ bài viết gốc",
        );
      }
      updatePayload.visibility = dto.visibility;
    }

    await this.postRepository.updatePostAndReplies(postId, updatePayload, dto.visibility);

    return this.getPostById(postId, userId);
  }

  async deletePost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findByIdWithMedia(postId);

    if (!post || post.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException("Bạn không có quyền xóa bài viết này");
    }

    const mediaToDelete: Array<{
      publicId: string;
      type: "IMAGE" | "VIDEO" | "AUDIO";
    }> = (post.media || []).map((media) => ({
      publicId: media.publicId,
      type: media.type,
    }));

    await this.postRepository.deletePostRecord(postId, post);

    if (mediaToDelete.length > 0) {
      Promise.all(
        mediaToDelete.map((media) => this.mediaService.deleteFile(media.publicId, media.type)),
      ).catch((err) => this.logger.error("Lỗi khi xóa media trên Cloudinary:", err));
    }

    return {
      message: "Xóa bài viết thành công",
      id: postId,
    };
  }

  toPostResponse(
    post: ResponsePost,
    options?: {
      likedSet?: Set<string>;
      repostedSet?: Set<string>;
      bookmarkedSet?: Set<string>;
    },
  ): PostResponseDto {
    return PostResponseMapper.fromEntity(post, options);
  }

  async canView(post: PostAccessSource, viewerId?: string): Promise<boolean> {
    let visibilitySource: PostAccessSource | null = post;
    if (post.rootId) {
      visibilitySource = await this.postRepository.findByIdWithAuthor(post.rootId);

      if (!visibilitySource) {
        return false;
      }
    }

    let author = visibilitySource.author;
    if (!author && visibilitySource.authorId) {
      author = await this.usersService.findActiveUserById(visibilitySource.authorId);
    }

    if (!author?.isActive || !author.isEmailVerified) {
      return false;
    }

    if (viewerId && viewerId === visibilitySource.authorId) {
      return true;
    }

    if (visibilitySource.visibility === "PUBLIC") {
      return true;
    }

    if (visibilitySource.visibility === "PRIVATE") {
      return false;
    }

    if (visibilitySource.visibility === "FOLLOWERS") {
      if (!viewerId) return false;
      return this.usersService.isFollowing(viewerId, visibilitySource.authorId);
    }

    return false;
  }

  async canViewMany(posts: PostAccessSource[], viewerId?: string): Promise<boolean[]> {
    const rootIds = [...new Set(posts.flatMap((post) => (post.rootId ? [post.rootId] : [])))];
    const roots = await this.postRepository.findManyWithAuthors(rootIds);
    const rootsById = new Map(roots.map((root) => [root.id, root]));
    const sources = posts.map((post) => (post.rootId ? rootsById.get(post.rootId) : post));
    const followAuthorIds = [
      ...new Set(
        sources.flatMap((source) => (source?.visibility === "FOLLOWERS" ? [source.authorId] : [])),
      ),
    ];
    const followedIds = new Set(
      viewerId && followAuthorIds.length > 0
        ? await this.usersService.getFollowedIds(viewerId, followAuthorIds)
        : [],
    );

    return sources.map((source) => {
      const author = source?.author;
      if (!source || !author?.isActive || !author?.isEmailVerified) return false;
      if (viewerId && viewerId === source.authorId) return true;
      if (source.visibility === "PUBLIC") return true;
      if (source.visibility === "PRIVATE") return false;
      return source.visibility === "FOLLOWERS" && !!viewerId && followedIds.has(source.authorId);
    });
  }

  async getPostById(postId: string, viewerId?: string) {
    const post = await this.postRepository.findByIdForResponse(postId);

    if (!post) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    if (post.isDeleted) {
      return {
        id: post.id,
        isDeleted: true as const,
        createdAt: post.createdAt,
        replyCount: post.replyCount,
      };
    }

    const allowed = await this.canView(post, viewerId);
    if (!allowed) {
      throw new ForbiddenException("Bạn không có quyền xem bài viết này");
    }

    const likedSet = new Set<string>();
    const repostedSet = new Set<string>();
    const bookmarkedSet = new Set<string>();

    if (viewerId) {
      const marks = await this.postRepository.findViewerMarks(viewerId, [postId]);
      if (marks.likes.length > 0) likedSet.add(postId);
      if (marks.reposts.length > 0) repostedSet.add(postId);
      if (marks.bookmarks.length > 0) bookmarkedSet.add(postId);
    }

    return this.toPostResponse(post, { likedSet, repostedSet, bookmarkedSet });
  }

  async getReplies(postId: string, query: CursorPaginationDto, viewerId?: string) {
    const parentPost = await this.postRepository.findByIdWithAuthor(postId);

    if (!parentPost) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const rootIdToCheck = parentPost.rootId || (parentPost.parentId ? null : parentPost.id);
    if (rootIdToCheck) {
      const rootPost =
        rootIdToCheck === parentPost.id
          ? parentPost
          : await this.postRepository.findByIdWithAuthor(rootIdToCheck);

      if (rootPost) {
        const canViewRoot = await this.canView(rootPost, viewerId);
        if (!canViewRoot) {
          throw new ForbiddenException(
            "Bạn không có quyền xem các câu trả lời trong chuỗi bài này",
          );
        }
      }
    }

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = createdCursor.decode(query.cursor);

    const replies = await this.postRepository.listReplies(postId, limit, cursor);

    const hasNextPage = replies.length > limit;
    const items = hasNextPage ? replies.slice(0, limit) : replies;

    const marks = await this.viewerMarks(items, viewerId);
    const lastItem = items[items.length - 1];
    const nextCursor = hasNextPage && lastItem ? createdCursor.encode(lastItem) : null;

    return {
      items: items.map((item) => this.toPostResponse(item, marks)),
      nextCursor,
    };
  }

  async getAncestors(postId: string, viewerId?: string) {
    const currentPost = await this.postRepository.findById(postId);

    if (!currentPost) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    if (!currentPost.parentId) {
      return { ancestors: [] };
    }

    const ancestorsList = await this.postRepository.findAncestorsForResponse(postId, 20);

    if (ancestorsList.length > 0) {
      const rootPost = ancestorsList[0];
      const canViewRoot = await this.canView(rootPost, viewerId);
      if (!canViewRoot) {
        throw new ForbiddenException("Bạn không có quyền xem chuỗi bài viết này");
      }
    }

    const marks = await this.viewerMarks(ancestorsList, viewerId);
    return {
      ancestors: ancestorsList.map((item) => this.toPostResponse(item, marks)),
    };
  }

  async repost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const targetPost = await this.postRepository.findByIdWithAuthor(postId);

    if (!targetPost || targetPost.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    if (targetPost.visibility !== "PUBLIC" || !(await this.canView(targetPost))) {
      throw new ForbiddenException("Chỉ có thể chia sẻ lại bài viết công khai");
    }

    // Kiểm tra xem người dùng đã repost chưa
    const existingRepost = await this.postRepository.findRepost(userId, postId);

    if (existingRepost) {
      // Idempotent: Đã repost rồi thì trả về thành công kèm số đếm hiện tại
      return {
        reposted: true,
        repostCount: targetPost.repostCount,
      };
    }

    let result: { reposted: boolean; repostCount: number };
    let inserted = false;
    try {
      await this.postRepository.createRepostAndIncrement(postId, userId);
      inserted = true;
      result = { reposted: true, repostCount: targetPost.repostCount + 1 };
    } catch (error) {
      if (!this.isUniqueConstraintError(error)) throw error;
      const latestPost = await this.postRepository.findById(postId);
      result = {
        reposted: true,
        repostCount: latestPost?.repostCount ?? targetPost.repostCount,
      };
    }

    if (inserted && targetPost.authorId !== userId) {
      this.eventEmitter.emit(POST_EVENTS.REPOSTED, {
        actorId: userId,
        postId,
        postAuthorId: targetPost.authorId,
      } satisfies PostRepostedEvent);
    }

    return result;
  }

  async unrepost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const targetPost = await this.postRepository.findById(postId);

    if (!targetPost) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const existingRepost = await this.postRepository.findRepost(userId, postId);

    if (!existingRepost) {
      return {
        reposted: false,
        repostCount: targetPost.repostCount,
      };
    }

    const { deletedCount, repostCount } = await this.postRepository.removeRepostAndDecrement(
      postId,
      userId,
    );
    return {
      reposted: false,
      repostCount: repostCount ?? Math.max(0, targetPost.repostCount - deletedCount),
    };
  }

  async likePost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findById(postId);

    if (!post || post.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const allowed = await this.canView(post, userId);
    if (!allowed) {
      throw new ForbiddenException("Bạn không có quyền tương tác với bài viết này");
    }

    const existingLike = await this.postRepository.findLike(userId, postId);

    if (existingLike) {
      return {
        liked: true,
        likeCount: post.likeCount,
      };
    }

    let result: { liked: boolean; likeCount: number };
    let inserted = false;
    try {
      await this.postRepository.createLikeAndIncrement(postId, userId);
      inserted = true;
      result = { liked: true, likeCount: post.likeCount + 1 };
    } catch (error) {
      if (!this.isUniqueConstraintError(error)) throw error;
      const latestPost = await this.postRepository.findById(postId);
      result = {
        liked: true,
        likeCount: latestPost?.likeCount ?? post.likeCount,
      };
    }

    if (inserted && post.authorId !== userId) {
      this.eventEmitter.emit(POST_EVENTS.LIKED, {
        actorId: userId,
        postId,
        postAuthorId: post.authorId,
      } satisfies PostLikedEvent);
    }

    return result;
  }

  async unlikePost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const existingLike = await this.postRepository.findLike(userId, postId);

    if (!existingLike) {
      return {
        liked: false,
        likeCount: post.likeCount,
      };
    }

    const { deletedCount, likeCount } = await this.postRepository.removeLikeAndDecrement(
      postId,
      userId,
    );
    return {
      liked: false,
      likeCount: likeCount ?? Math.max(0, post.likeCount - deletedCount),
    };
  }

  async getPostLikes(
    postId: string,
    query: OffsetPaginationDto,
    viewerId?: string,
  ): Promise<PostLikesResponseDto> {
    const post = await this.postRepository.findById(postId);

    if (!post || post.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const allowed = await this.canView(post, viewerId);
    if (!allowed) {
      throw new ForbiddenException("Bạn không có quyền xem thông tin bài viết này");
    }

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = likeCursor.decode(query.cursor);

    if (cursor) {
      const likes = await this.postRepository.listPostLikes(postId, {
        limit: limit + 1,
        cursor,
      });

      const hasNextPage = likes.length > limit;
      const items = hasNextPage ? likes.slice(0, limit) : likes;
      const nextCursor =
        hasNextPage && items.length > 0 ? likeCursor.encode(items[items.length - 1]) : null;

      return {
        items: items.map((item) => ({
          id: item.user.id,
          username: item.user.username,
          displayName: item.user.displayName,
          avatarUrl: item.user.avatarUrl,
          bio: item.user.bio,
          likedAt: item.createdAt,
        })),
        nextCursor,
      };
    }

    const page = Math.max(1, Number(query.page) || 1);
    const skip = (page - 1) * limit;

    const [likes, total] = await Promise.all([
      this.postRepository.listPostLikes(postId, { offset: skip, limit }),
      this.postRepository.countPostLikes(postId),
    ]);
    const nextCursor =
      likes.length === limit && skip + limit < total
        ? likeCursor.encode(likes[likes.length - 1])
        : null;

    return {
      items: likes.map((item) => ({
        id: item.user.id,
        username: item.user.username,
        displayName: item.user.displayName,
        avatarUrl: item.user.avatarUrl,
        bio: item.user.bio,
        likedAt: item.createdAt,
      })),
      nextCursor,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async bookmarkPost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findById(postId);

    if (!post || post.isDeleted) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const allowed = await this.canView(post, userId);
    if (!allowed) {
      throw new ForbiddenException("Bạn không có quyền lưu bài viết này");
    }

    const existingBookmark = await this.postRepository.findBookmark(userId, postId);

    if (existingBookmark) {
      return { bookmarked: true };
    }

    try {
      await this.postRepository.createBookmarkAndIncrement(postId, userId);
      return { bookmarked: true };
    } catch (error) {
      if (!this.isUniqueConstraintError(error)) throw error;
      return { bookmarked: true };
    }
  }

  async unbookmarkPost(postId: string, userId: string) {
    await this.usersService.ensureActiveUser(userId);

    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new NotFoundException("Không tìm thấy bài viết");
    }

    const existingBookmark = await this.postRepository.findBookmark(userId, postId);

    if (!existingBookmark) {
      return { bookmarked: false };
    }

    await this.postRepository.removeBookmarkAndDecrement(postId, userId);
    return { bookmarked: false };
  }

  async getBookmarks(userId: string, query: CursorPaginationDto) {
    return this.getMarkedPosts(userId, query, "bookmark");
  }

  async getLikedPosts(userId: string, query: CursorPaginationDto) {
    return this.getMarkedPosts(userId, query, "like");
  }

  private async getMarkedPosts(
    userId: string,
    query: CursorPaginationDto,
    kind: "bookmark" | "like",
  ) {
    await this.usersService.ensureActiveUser(userId);

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const batchSize = Math.min(100, Math.max(20, limit * 2));
    let scanCursor = markedCursor.decode(query.cursor);
    const accessible: Array<{ marker: MarkReference; post: PostForResponse }> = [];
    let lastScanned: MarkReference | null = null;
    let hasMore = false;

    for (let batchIndex = 0; batchIndex < 3 && accessible.length <= limit; batchIndex++) {
      const batch = await this.postRepository.listMarkedPostReferences(
        kind,
        userId,
        batchSize,
        scanCursor,
      );
      if (batch.length === 0) {
        hasMore = false;
        break;
      }
      lastScanned = batch[batch.length - 1];
      hasMore = batch.length === batchSize;

      const batchIds = batch.map((marker) => marker.postId);
      const posts = await this.postRepository.findPostsByIdsForResponse(batchIds);
      const postMap = new Map(posts.map((post) => [post.id, post]));
      const candidatePosts = batch.map((marker) => postMap.get(marker.postId));
      const existingPosts = candidatePosts.filter((post) => post !== undefined);
      const visible = await this.canViewMany(existingPosts, userId);
      const visibleByPostId = new Map(
        existingPosts.map((post, index: number) => [post.id, visible[index]]),
      );
      for (let index = 0; index < batch.length; index++) {
        const candidate = postMap.get(batch[index].postId);
        if (candidate && visibleByPostId.get(candidate.id)) {
          accessible.push({
            marker: batch[index],
            post: candidate,
          });
        }
        if (accessible.length > limit) break;
      }
      if (!hasMore || accessible.length > limit) break;
      scanCursor = {
        createdAt: lastScanned.createdAt,
        postId: lastScanned.postId,
      };
    }

    const page = accessible.slice(0, limit);
    const orderedPosts = page.map((entry) => entry.post);
    const postIds = orderedPosts.map((post) => post.id);
    if (postIds.length === 0)
      return {
        items: [],
        nextCursor: hasMore && lastScanned ? markedCursor.encode(lastScanned) : null,
      };

    const likedSet = new Set<string>(kind === "like" ? postIds : []);
    const repostedSet = new Set<string>();
    const bookmarkedSet = new Set<string>(kind === "bookmark" ? postIds : []);

    const { likes, bookmarks, reposts } = await this.postRepository.findSecondaryMarks(
      kind,
      userId,
      postIds,
    );

    likes.forEach((l) => void likedSet.add(l.postId));
    bookmarks.forEach((b) => void bookmarkedSet.add(b.postId));
    reposts.forEach((r) => {
      if (r.repostOfId) repostedSet.add(r.repostOfId);
    });

    return {
      items: orderedPosts.map((post) =>
        this.toPostResponse(post, { likedSet, repostedSet, bookmarkedSet }),
      ),
      nextCursor:
        accessible.length > limit
          ? markedCursor.encode(page[page.length - 1].marker)
          : hasMore && lastScanned
            ? markedCursor.encode(lastScanned)
            : null,
    };
  }

  private async viewerMarks(posts: { id: string }[], viewerId?: string) {
    const likedSet = new Set<string>();
    const repostedSet = new Set<string>();
    const bookmarkedSet = new Set<string>();
    if (viewerId && posts.length) {
      const marks = await this.postRepository.findViewerMarks(
        viewerId,
        posts.map((post) => post.id),
      );
      for (const like of marks.likes) likedSet.add(like.postId);
      for (const repost of marks.reposts) {
        if (repost.repostOfId) repostedSet.add(repost.repostOfId);
      }
      for (const bookmark of marks.bookmarks) bookmarkedSet.add(bookmark.postId);
    }
    return { likedSet, repostedSet, bookmarkedSet };
  }

  private async timelinePage(
    posts: ResponsePost[],
    limit: number,
    viewerId: string | undefined,
    mode: "feed" | "prefiltered" | "replies",
  ) {
    const candidates = posts.slice(0, limit);
    // Advance over every scanned row, even if filtering leaves an empty page.
    const last = candidates.at(-1);
    const nextCursor = posts.length > limit && last ? createdCursor.encode(last) : null;
    let items = candidates;
    if (mode !== "prefiltered") {
      const visible = await this.canViewMany(candidates, viewerId);
      items = candidates.filter((_, index) => visible[index]);
    }
    if (mode !== "replies") items = this.deduplicateReposts(items);
    const marks = await this.viewerMarks(items, viewerId);
    return { items: items.map((post) => this.toPostResponse(post, marks)), nextCursor };
  }

  private deduplicateReposts<
    T extends { id: string; repostOfId?: string | null; repostOf?: { isDeleted?: boolean } | null },
  >(items: T[]): T[] {
    const seen = new Set<string>();
    const unique: T[] = [];
    for (const item of items) {
      const key =
        item.repostOfId && item.repostOf && !item.repostOf.isDeleted ? item.repostOfId : item.id;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
    }
    return unique;
  }

  async getFeed(userId: string, query: CursorPaginationDto) {
    await this.usersService.ensureActiveUser(userId);

    const followingIds = await this.usersService.getActiveFollowingIds(userId);
    const targetAuthorIds = [userId, ...followingIds];

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = createdCursor.decode(query.cursor);

    const posts = await this.postRepository.listFeedPosts(targetAuthorIds, limit, cursor);

    return this.timelinePage(posts, limit, userId, "feed");
  }

  async getExplore(query: ExploreQueryDto, viewerId?: string, searchTerm?: string) {
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = createdCursor.decode(query.cursor);

    const posts = await this.postRepository.listExplorePosts(
      limit,
      cursor,
      searchTerm,
      query.mediaOnly === "true",
    );

    return this.timelinePage(posts, limit, viewerId, "prefiltered");
  }

  async getUserPosts(username: string, query: CursorPaginationDto, viewerId?: string) {
    const targetUser = await this.usersService.findActiveUserByUsername(username);

    const isOwner = viewerId === targetUser.id;
    let isFollowing = false;
    if (viewerId && !isOwner) {
      isFollowing = await this.usersService.isFollowing(viewerId, targetUser.id);
    }

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = createdCursor.decode(query.cursor);

    const allowedVisibilities: ("PUBLIC" | "FOLLOWERS" | "PRIVATE")[] = isOwner
      ? ["PUBLIC", "FOLLOWERS", "PRIVATE"]
      : isFollowing
        ? ["PUBLIC", "FOLLOWERS"]
        : ["PUBLIC"];

    const posts = await this.postRepository.listUserPosts(
      targetUser.id,
      allowedVisibilities,
      limit,
      cursor,
    );

    return this.timelinePage(posts, limit, viewerId, "prefiltered");
  }

  async getUserReplies(username: string, query: CursorPaginationDto, viewerId?: string) {
    const targetUser = await this.usersService.findActiveUserByUsername(username);

    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const cursor = createdCursor.decode(query.cursor);

    const posts = await this.postRepository.listUserReplies(targetUser.id, limit, cursor);

    return this.timelinePage(posts, limit, viewerId, "replies");
  }

  reconcileCounters(targetPostId?: string) {
    return reconcileCounters(this.postRepository, targetPostId);
  }

  private isUniqueConstraintError(error: unknown): boolean {
    if (typeof error !== "object" || error === null) return false;
    const candidate = error as { code?: string; message?: string };
    return (
      candidate.code === "23505" ||
      candidate.message?.includes("duplicate key") === true ||
      candidate.message?.includes("violates unique constraint") === true
    );
  }
}
