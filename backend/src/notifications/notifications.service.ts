import { Temporal } from "@js-temporal/polyfill";
import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { EventsGateway } from "../gateway/events.gateway.js";
import { PostsService } from "../posts/posts.service.js";
import type { NotificationPaginationDto } from "./dto/notification-pagination.dto.js";
import {
  type MarkAllReadResultDto,
  type MarkReadResultDto,
  type NotificationPaginatedResponseDto,
  NotificationResponseMapper,
  type UnreadCountResponseDto,
} from "./dto/notification-response.dto.js";
import { NotificationsRepository } from "./notifications.repository.js";

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(NotificationsRepository)
    private readonly notificationsRepository: NotificationsRepository,
    @Inject(EventsGateway) private readonly eventsGateway: EventsGateway,
    @Inject(PostsService) private readonly postsService: PostsService,
  ) {}

  async getNotifications(
    userId: string,
    query: NotificationPaginationDto,
  ): Promise<NotificationPaginatedResponseDto> {
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));

    let cursor: { createdAt: Temporal.Instant; id: string } | undefined;
    if (query.cursor) {
      try {
        const decoded = JSON.parse(Buffer.from(query.cursor, "base64").toString("utf8"));
        if (
          typeof decoded === "object" &&
          decoded !== null &&
          typeof decoded.createdAt === "string" &&
          typeof decoded.id === "string" &&
          decoded.id.length > 0
        ) {
          cursor = {
            createdAt: Temporal.Instant.from(decoded.createdAt),
            id: decoded.id,
          };
        }
      } catch {
        // Cursor không hợp lệ thì bỏ qua
      }
    }

    const items = await this.notificationsRepository.findManyWithCursor(userId, limit, cursor);

    const hasMore = items.length > limit;
    const dataItems = hasMore ? items.slice(0, limit) : items;

    let nextCursor: string | null = null;
    if (hasMore && dataItems.length > 0) {
      const last = dataItems[dataItems.length - 1];
      nextCursor = Buffer.from(JSON.stringify({ createdAt: last.createdAt, id: last.id })).toString(
        "base64",
      );
    }

    const posts = dataItems.flatMap((item) => (item.post ? [item.post] : []));
    const access = posts.length > 0 ? await this.postsService.canViewMany(posts, userId) : [];
    const visiblePostIds = new Set(
      posts.filter((_post, index) => access[index]).map((post) => post.id),
    );

    return {
      data: dataItems.map((item) =>
        NotificationResponseMapper.toItemDto(item, !!item.post && visiblePostIds.has(item.post.id)),
      ),
      nextCursor,
      hasMore,
    };
  }

  async getUnreadCount(userId: string): Promise<UnreadCountResponseDto> {
    const count = await this.notificationsRepository.countUnread(userId);
    return { count };
  }

  async markAsRead(userId: string, notificationId: string): Promise<MarkReadResultDto> {
    const notification = await this.notificationsRepository.findById(notificationId);

    if (!notification || notification.recipientId !== userId) {
      throw new NotFoundException("Thông báo không tồn tại");
    }

    if (!notification.isRead) {
      await this.notificationsRepository.markAsRead(notificationId);

      const unread = await this.getUnreadCount(userId);
      this.eventsGateway.pushToUser(userId, "notification:unread-count", unread);
    }

    return {
      success: true,
      id: notificationId,
    };
  }

  async markAllAsRead(userId: string): Promise<MarkAllReadResultDto> {
    const affectedRows = await this.notificationsRepository.markAllAsRead(userId);

    this.eventsGateway.pushToUser(userId, "notification:unread-count", {
      count: 0,
    });

    return {
      success: true,
      count: affectedRows,
    };
  }
}
