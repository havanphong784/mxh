import { useCallback, useMemo, useState } from "react";
import { useInboxStore } from "@/shared/stores/inbox.store";
import type { Notice } from "../data";
import { markAllNoticesRead, markNoticeRead, readNotices, unreadCount } from "../data";
import { useInboxRevisions, usePages, useResource, useWrite } from "../use-inbox";
export type FilterKey = "all" | "unread" | "LIKE" | "REPLY" | "SHARE" | "FOLLOW";

const loadNoticeCount = (signal: AbortSignal) => unreadCount("notifications", signal);

function dayBucket(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "Trước đó";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfItem) / 86_400_000);
  if (diffDays <= 0) return "Hôm nay";
  if (diffDays === 1) return "Hôm qua";
  return "Trước đó";
}

function matchesFilter(notice: Notice, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "unread") return !notice.isRead;
  if (filter === "SHARE") return notice.type === "REPOST" || notice.type === "QUOTE";
  return notice.type === filter;
}

export function useNotices(userId: string) {
  const { revisions, invalidate } = useInboxRevisions();
  const countResource = useResource(loadNoticeCount, revisions.counts, ["unread-notices", userId]);
  const notices = usePages(readNotices, revisions.notifications);
  const write = useWrite();
  const setBellCount = useInboxStore((state) => state.setCount);

  const [filter, setFilter] = useState<FilterKey>("all");
  const [pendingId, setPendingId] = useState<string | "all" | null>(null);
  const [actionError, setActionError] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const items = notices.page?.items;
  const loadedUnread = useMemo(
    () => (items ? items.filter((item) => !item.isRead).length : 0),
    [items],
  );
  const unreadTotal = countResource.value?.count ?? loadedUnread;

  const filteredItems = useMemo(
    () => (items ? items.filter((item) => matchesFilter(item, filter)) : undefined),
    [items, filter],
  );

  const grouped = useMemo(() => {
    if (!filteredItems?.length) return [];
    const order: string[] = [];
    const map = new Map<string, Notice[]>();
    for (const notice of filteredItems) {
      const bucket = dayBucket(notice.createdAt);
      const list = map.get(bucket);
      if (list) list.push(notice);
      else {
        order.push(bucket);
        map.set(bucket, [notice]);
      }
    }
    return order.map((label) => ({ label, items: map.get(label) ?? [] }));
  }, [filteredItems]);

  const mark = useCallback(
    (id?: string) => {
      if (pendingId) return;
      const target = id ? items?.find((item) => item.id === id) : undefined;
      const wasUnread = id ? Boolean(target && !target.isRead) : unreadTotal > 0;
      setPendingId(id ?? "all");
      setActionError(false);
      setAnnouncement("");
      void write<{ success: boolean }>(
        (signal) => (id ? markNoticeRead(id, signal) : markAllNoticesRead(signal)),
        (result) => {
          setPendingId(null);
          if (!result.success) {
            setActionError(true);
            return;
          }
          notices.update((current) =>
            current.map((notice) =>
              !id || notice.id === id ? { ...notice, isRead: true } : notice,
            ),
          );
          if (id) {
            if (wasUnread) {
              const latest = useInboxStore.getState().counts.bell;
              setBellCount("bell", Math.max(0, latest - 1));
            }
            setAnnouncement("Đã đánh dấu thông báo là đã đọc.");
          } else {
            setBellCount("bell", 0);
            setAnnouncement("Đã đánh dấu tất cả thông báo là đã đọc.");
          }
          invalidate({ notifications: true, counts: true });
        },
        () => {
          setActionError(true);
          setPendingId(null);
        },
      );
    },
    [pendingId, items, unreadTotal, write, notices, setBellCount, invalidate],
  );

  const hasUnreadAction = unreadTotal > 0 || loadedUnread > 0;
  return {
    countResource,
    notices,
    invalidate,
    filter,
    setFilter,
    pendingId,
    actionError,
    announcement,
    items,
    unreadTotal,
    filteredItems,
    grouped,
    mark,
    hasUnreadAction,
  };
}
