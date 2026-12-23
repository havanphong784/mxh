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
import type { CursorPage } from "../../../common/dto/cursor-page.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { CursorPaginationDto } from "../../../common/dto/cursor-pagination.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { SearchQueryDto } from "../../../common/dto/search-query.dto.js";
import { CurrentUser } from "../../../common/http/current-user.decorator.js";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard.js";
import { OptionalJwtAuthGuard } from "../../auth/guards/optional-jwt-auth.guard.js";
import type { PostResponseDto } from "../../posts/dto/post-response.dto.js";
import { PostsService } from "../../posts/posts.service.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { ChangePasswordDto } from "../dto/change-password.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { FollowPaginationDto } from "../dto/follow-pagination.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { UpdateProfileDto } from "../dto/update-profile.dto.js";
import type {
  FollowActionResultDto,
  FollowPaginatedResponseDto,
  MyProfileResponseDto,
  PublicProfileResponseDto,
  UserSummaryDto,
} from "../dto/user-response.dto.js";
import { UsersService } from "../users.service.js";

@Controller("users")
export class UsersController {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(PostsService) private readonly postsService: PostsService,
  ) {}

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async getMyProfile(@CurrentUser("sub") userId: string): Promise<MyProfileResponseDto> {
    return this.usersService.getMyProfile(userId);
  }

  @Get("search")
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  async searchUsers(@Query() query: SearchQueryDto): Promise<CursorPage<UserSummaryDto>> {
    return this.usersService.searchUsers(query.q, query.cursor, query.limit);
  }

  @Get("suggestions")
  @UseGuards(OptionalJwtAuthGuard)
  async suggestUsers(@CurrentUser("sub") viewerId?: string): Promise<{ items: UserSummaryDto[] }> {
    return this.usersService.suggestUsers(viewerId);
  }

  @Get(":username")
  @UseGuards(OptionalJwtAuthGuard)
  async getPublicProfile(
    @Param("username") username: string,
    @CurrentUser("sub") currentUserId?: string,
  ): Promise<PublicProfileResponseDto> {
    return this.usersService.getPublicProfile(username, currentUserId);
  }

  @Post(":id/follow")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async follow(
    @CurrentUser("sub") currentUserId: string,
    @Param("id") targetUserId: string,
  ): Promise<FollowActionResultDto> {
    return this.usersService.followUser(currentUserId, targetUserId);
  }

  @Delete(":id/follow")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async unfollow(
    @CurrentUser("sub") currentUserId: string,
    @Param("id") targetUserId: string,
  ): Promise<void> {
    await this.usersService.unfollowUser(currentUserId, targetUserId);
  }

  @Get(":username/followers")
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getFollowers(
    @Param("username") username: string,
    @Query() query: FollowPaginationDto,
  ): Promise<FollowPaginatedResponseDto> {
    return this.usersService.getFollowers(username, query);
  }

  @Get(":username/following")
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getFollowing(
    @Param("username") username: string,
    @Query() query: FollowPaginationDto,
  ): Promise<FollowPaginatedResponseDto> {
    return this.usersService.getFollowing(username, query);
  }

  @Get(":username/posts")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getUserPosts(
    @Param("username") username: string,
    @Query() query: CursorPaginationDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getUserPosts(username, query, viewerId);
  }

  @Get(":username/replies")
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getUserReplies(
    @Param("username") username: string,
    @Query() query: CursorPaginationDto,
    @CurrentUser("sub") viewerId?: string,
  ): Promise<CursorPage<PostResponseDto>> {
    return this.postsService.getUserReplies(username, query, viewerId);
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async updateProfile(
    @CurrentUser("sub") userId: string,
    @Body() dto: UpdateProfileDto,
  ): Promise<MyProfileResponseDto> {
    return this.usersService.updateProfile(userId, dto);
  }

  @Post("change-password")
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentUser("sub") userId: string,
    @CurrentUser("sessionId") currentSessionId: string,
    @Body() dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    return this.usersService.changePassword(userId, dto, currentSessionId);
  }
}
