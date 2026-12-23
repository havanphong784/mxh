import type { Temporal } from "@js-temporal/polyfill";
import type { NotificationsRepository } from "../notifications.repository.js";

type NotificationWithDetails = Pick<
  NonNullable<Awaited<ReturnType<NotificationsRepository["findByIdWithDetails"]>>>,
  "id" | "type" | "isRead" | "createdAt"
> & {
  actor: NotificationActorDto | null;
  post: (NotificationPostDto & { isDeleted: boolean }) | null;
};

export interface NotificationActorDto {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface NotificationPostDto {
  id: string;
  content: string | null;
}

export interface NotificationItemDto {
  id: string;
  type: "LIKE" | "REPLY" | "REPOST" | "QUOTE" | "FOLLOW";
  isRead: boolean;
  createdAt: Temporal.Instant | Date | string;
  actor: NotificationActorDto | null;
  post: NotificationPostDto | null;
}

export interface NotificationPaginatedResponseDto {
  data: NotificationItemDto[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface UnreadCountResponseDto {
  count: number;
}

export interface MarkReadResultDto {
  success: boolean;
  id: string;
}

export interface MarkAllReadResultDto {
  success: boolean;
  count: number;
}

export const NotificationResponseMapper = {
  toItemDto(item: NotificationWithDetails, canViewPost = false): NotificationItemDto {
    return {
      id: item.id,
      type: item.type,
      isRead: item.isRead,
      createdAt: item.createdAt,
      actor: item.actor
        ? {
            id: item.actor.id,
            username: item.actor.username,
            displayName: item.actor.displayName,
            avatarUrl: item.actor.avatarUrl,
          }
        : null,
      post:
        canViewPost && item.post && !item.post.isDeleted
          ? {
              id: item.post.id,
              content: item.post.content ? item.post.content.slice(0, 100) : null,
            }
          : null,
    };
  },
};
