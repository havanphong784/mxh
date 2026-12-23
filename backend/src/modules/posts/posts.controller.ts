import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { CursorPage } from "../../common/dto/cursor-page.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { CursorPaginationDto } from "../../common/dto/cursor-pagination.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { ExploreQueryDto } from "../../common/dto/explore-query.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { SearchQueryDto } from "../../common/dto/search-query.dto.js";
import { CurrentUser } from "../../common/http/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { OptionalJwtAuthGuard } from "../auth/guards/optional-jwt-auth.guard.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { CreatePostDto } from "./dto/create-post.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { OffsetPaginationDto } from "./dto/offset-pagination.dto.js";
import type { PostLikesResponseDto, PostResponseDto } from "./dto/post-response.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { UpdatePostDto } from "./dto/update-post.dto.js";
import { PostsService } from "./posts.service.js";

@Controller("posts")
export class PostsController {
  constructor(@Inject(PostsService) private readonly postsService: PostsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @CurrentUser("sub") userId: string,
    @Body() dto: CreatePostDto,
  ): Promise<PostResponseDto> {
    return this.postsService.createPost(userId, dto);
  }

  @Get("feed")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getFeed(
    @CurrentUser("sub") userId: string,
    @Query() query: CursorPaginationDto,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getFeed(userId, query);
  }

  @Get("explore")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getExplore(
    @Query() query: ExploreQueryDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getExplore(query, viewerId);
  }

  @Get("search")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  async searchPosts(
    @Query() query: SearchQueryDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getExplore(query, viewerId, query.q);
  }

  @Get("bookmarks")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getBookmarks(
    @CurrentUser("sub") userId: string,
    @Query() query: CursorPaginationDto,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getBookmarks(userId, query);
  }

  @Get("liked")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getLikedPosts(
    @CurrentUser("sub") userId: string,
    @Query() query: CursorPaginationDto,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getLikedPosts(userId, query);
  }

  @Get(":id")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getPostById(
    @Param("id") postId: string,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<PostResponseDto> {
    return this.postsService.getPostById(postId, viewerId);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  async updatePost(
    @Param("id") postId: string,
    @CurrentUser("sub") userId: string,
    @Body() dto: UpdatePostDto,
  ): Promise<PostResponseDto> {
    return this.postsService.updatePost(postId, userId, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePost(@Param("id") postId: string, @CurrentUser("sub") userId: string): Promise<void> {
    await this.postsService.deletePost(postId, userId);
  }

  @Get(":id/replies")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getReplies(
    @Param("id") postId: string,
    @Query() query: CursorPaginationDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getReplies(postId, query, viewerId);
  }

  @Get(":id/ancestors")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getAncestors(
    @Param("id") postId: string,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<{ ancestors: PostResponseDto[] }> {
    return this.postsService.getAncestors(postId, viewerId);
  }

  @Post(":id/repost")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async repost(
    @Param("id") postId: string,
    @CurrentUser("sub") userId: string,
  ): Promise<{ reposted: boolean; repostCount: number }> {
    return this.postsService.repost(postId, userId);
  }

  @Delete(":id/repost")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async unrepost(@Param("id") postId: string, @CurrentUser("sub") userId: string): Promise<void> {
    await this.postsService.unrepost(postId, userId);
  }

  @Post(":id/like")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async likePost(
    @Param("id") postId: string,
    @CurrentUser("sub") userId: string,
  ): Promise<{ liked: boolean; likeCount: number }> {
    return this.postsService.likePost(postId, userId);
  }

  @Delete(":id/like")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async unlikePost(@Param("id") postId: string, @CurrentUser("sub") userId: string): Promise<void> {
    await this.postsService.unlikePost(postId, userId);
  }

  @Get(":id/likes")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getPostLikes(
    @Param("id") postId: string,
    @Query() query: OffsetPaginationDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<PostLikesResponseDto> {
    return this.postsService.getPostLikes(postId, query, viewerId);
  }

  @Post(":id/bookmark")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async bookmarkPost(
    @Param("id") postId: string,
    @CurrentUser("sub") userId: string,
  ): Promise<{ bookmarked: boolean }> {
    return this.postsService.bookmarkPost(postId, userId);
  }

  @Delete(":id/bookmark")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async unbookmarkPost(
    @Param("id") postId: string,
    @CurrentUser("sub") userId: string,
  ): Promise<void> {
    await this.postsService.unbookmarkPost(postId, userId);
  }
}
