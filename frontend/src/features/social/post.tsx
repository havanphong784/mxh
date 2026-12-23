import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/shared/api/client";
import type { User } from "@/shared/api/session";
import { playSound, spawnActionBurst } from "@/shared/lib/feedback";
import type { ActivePost, Post, PostChange, Toggle } from "./model";
import { editPayload, isActive, postPath, postToggle, repostTarget } from "./model";
import { PostCardView, PostOwnerMenu, PostTombstone } from "./post-view";
import { errorLabel } from "./requests";

type CardProps = {
  post: Post;
  user: User | null;
  change: (change: PostChange) => void;
  featured?: boolean;
  threaded?: boolean;
  priority?: boolean;
};

export function PostCard({ post, user, change, featured, threaded, priority }: CardProps) {
  const target = repostTarget(post);
  const [panel, setPanel] = useState<"edit" | "delete" | null>(null);
  const [busy, setBusy] = useState<Toggle | "edit" | "delete" | null>(null);
  const [error, setError] = useState("");
  const [viewerState, setViewerState] = useState<ActivePost["interactions"]>();
  const menu = useRef<HTMLDetailsElement>(null);
  const menuToggle = useRef<HTMLElement>(null);
  const lock = useRef(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node))
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  async function perform(
    action: NonNullable<typeof busy>,
    task: (signal: AbortSignal) => Promise<void>,
  ) {
    if (!user || lock.current) return;
    lock.current = true;
    const controller = new AbortController();
    request.current = controller;
    setBusy(action);
    setError("");
    try {
      await task(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted)
        setError(errorLabel(failure, "Không thực hiện được thao tác. Vui lòng thử lại."));
    } finally {
      lock.current = false;
      if (!controller.signal.aborted) setBusy(null);
    }
  }
  function closePanel() {
    setPanel(null);
    setError("");
    menuToggle.current?.focus();
  }

  if (!isActive(post)) return <PostTombstone post={post} featured={featured} />;

  const wrapper = Boolean(post.repostOfId);
  const authoredWrapper = wrapper && post.author.id === user?.id;
  const isOwner = !wrapper && target?.author.id === user?.id && Boolean(user);
  const viewer = target && (viewerState ?? target.interactions);
  const reposted = Boolean(authoredWrapper || viewer?.isReposted);

  async function toggle(action: Toggle, anchor?: HTMLElement | null) {
    if (!target) return;
    await perform(action, async (signal) => {
      // Embedded originals may omit viewer flags. Check the target, not the wrapper, before toggling.
      const current = wrapper
        ? await api<Post>(postPath(target.id), { auth: true, signal })
        : target;
      if (!isActive(current)) throw new Error("Bài gốc không còn khả dụng.");
      const source = authoredWrapper
        ? {
            ...current,
            interactions: { ...current.interactions, isReposted: true },
          }
        : current;
      const next = postToggle(source, action);
      const response = await api<
        | {
            liked?: boolean;
            bookmarked?: boolean;
            reposted?: boolean;
            likeCount?: number;
            repostCount?: number;
          }
        | undefined
      >(next.path, { method: next.method, auth: true, signal });
      if (signal.aborted) return;
      const active = next.active
        ? ((action === "like"
            ? response?.liked
            : action === "bookmark"
              ? response?.bookmarked
              : response?.reposted) ?? true)
        : false;
      playSound(active ? action : "unlike");
      if (active) {
        spawnActionBurst(anchor ?? null, action);
        if (anchor) {
          anchor.removeAttribute("data-fx");
          void anchor.offsetWidth;
          anchor.dataset.fx = action;
          window.setTimeout(() => {
            if (anchor.dataset.fx === action) anchor.removeAttribute("data-fx");
          }, 600);
        }
      }
      const countKey =
        action === "like" ? "likeCount" : action === "repost" ? "repostCount" : "bookmarkCount";
      const count =
        action === "like"
          ? response?.likeCount
          : action === "repost"
            ? response?.repostCount
            : undefined;
      const flag =
        action === "like" ? "isLiked" : action === "bookmark" ? "isBookmarked" : "isReposted";
      if (wrapper) setViewerState({ ...source.interactions, [flag]: active });
      change({
        id: source.id,
        kind: "toggle",
        action,
        active,
        count:
          count ??
          Math.max(
            0,
            source.counters[countKey] + Number(active) - Number(source.interactions[flag]),
          ),
      });
      if (authoredWrapper && action === "repost" && !active)
        change({ id: post.id, kind: "delete" });
    });
  }

  let ownedMenu: ReactNode;
  if (isOwner)
    ownedMenu = (
      <PostOwnerMenu
        menu={menu}
        menuToggle={menuToggle}
        busy={busy !== null}
        onEdit={() => {
          if (menu.current) menu.current.open = false;
          setError("");
          setPanel("edit");
        }}
        onDelete={() => {
          if (menu.current) menu.current.open = false;
          setError("");
          setPanel("delete");
        }}
      />
    );

  return (
    <PostCardView
      post={post}
      target={target}
      user={user}
      featured={featured}
      threaded={threaded}
      priority={priority}
      wrapper={wrapper}
      authoredWrapper={authoredWrapper}
      reposted={reposted}
      viewer={viewer}
      busy={busy !== null}
      error={error}
      panel={panel}
      menu={ownedMenu}
      closePanel={closePanel}
      toggle={(action, anchor) => void toggle(action, anchor)}
      removeRepost={() =>
        void perform("repost", async (signal) => {
          if (!post.repostOfId) return;
          await api<void>(`${postPath(post.repostOfId)}/repost`, {
            method: "DELETE",
            auth: true,
            signal,
          });
          if (!signal.aborted) {
            playSound("unlike");
            change({ id: post.id, kind: "delete" });
          }
        })
      }
      save={(content, visibility) => {
        if (!target) return;
        void perform("edit", async (signal) => {
          const edited = await api<Post>(postPath(target.id), {
            method: "PATCH",
            body: editPayload(target, content, visibility),
            auth: true,
            signal,
          });
          if (!signal.aborted && isActive(edited)) {
            change({ id: target.id, kind: "edit", post: edited });
            closePanel();
          }
        });
      }}
      confirmDelete={() => {
        if (!target) return;
        void perform("delete", async (signal) => {
          await api<void>(postPath(target.id), { method: "DELETE", auth: true, signal });
          if (!signal.aborted) {
            change({ id: target.id, kind: "delete" });
            setPanel(null);
          }
        });
      }}
    />
  );
}
