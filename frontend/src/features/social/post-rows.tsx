import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { InfiniteScrollSentinel } from "@/shared/ui/infinite-scroll";
import type { PostChange } from "./model";
import { PostCard } from "./post";
import type { usePostPages } from "./requests";
import { Loading, Message } from "./ui";

type PostPages = ReturnType<typeof usePostPages>;
type PostPage = PostPages["page"];

function PostRowsList({
  page,
  user,
  change,
  threaded,
  freshIds,
}: {
  page: PostPage;
  user: User | null;
  change: (change: PostChange) => void;
  threaded?: boolean;
  freshIds?: ReadonlySet<string>;
}) {
  const [staggerIds] = useState<ReadonlyMap<string, number>>(() => {
    const map = new Map<string, number>();
    page.items.slice(0, 6).forEach((post, index) => {
      map.set(post.id, index);
    });
    return map;
  });
  return (
    <ul
      className="social-post-list"
      aria-label={threaded ? "Danh sách lời trả lời" : "Danh sách bài viết"}
    >
      {page.items.map((post, index) => {
        const isFresh = Boolean(freshIds?.has(post.id));
        const staggerIndex = !isFresh ? staggerIds.get(post.id) : undefined;
        const className = isFresh
          ? "fx-post-enter"
          : staggerIndex !== undefined
            ? "fx-post-stagger"
            : undefined;
        const style =
          staggerIndex !== undefined
            ? ({ "--stagger-index": staggerIndex } as CSSProperties)
            : undefined;
        return (
          <li key={post.id} className={className} style={style}>
            <PostCard
              post={post}
              user={user}
              change={change}
              threaded={threaded}
              priority={index === 0}
            />
          </li>
        );
      })}
    </ul>
  );
}

function PageMore({
  page,
  loadMore,
  threaded,
}: {
  page: PostPage;
  loadMore: () => void;
  threaded?: boolean;
}) {
  if (page.status === "error" || page.status === "more-error")
    return (
      <Message
        title="Không tải được thêm bài"
        error
        action={
          <Button type="button" className="button" onClick={loadMore}>
            Thử lại
          </Button>
        }
      >
        {page.error}
      </Message>
    );
  if (!page.next) return null;
  return (
    <div className="social-more">
      <InfiniteScrollSentinel enabled={page.status !== "more"} onVisible={loadMore} />
      <Button type="button" className="button" onClick={loadMore} disabled={page.status === "more"}>
        {page.status === "more" ? "Đang tải…" : threaded ? "Xem thêm trả lời" : "Xem thêm bài viết"}
      </Button>
      {page.status === "more" && (
        <span className="social-sr" role="status">
          Đang tải thêm bài viết.
        </span>
      )}
    </div>
  );
}

export function PageRows({
  pages,
  user,
  empty,
  hint,
  action,
  change,
  threaded,
  freshIds,
}: {
  pages: PostPages;
  user: User | null;
  empty: string;
  hint?: string;
  action?: ReactNode;
  change?: (change: PostChange) => void;
  threaded?: boolean;
  freshIds?: ReadonlySet<string>;
}) {
  const { page, loadMore } = pages;
  if (page.status === "loading" && !page.items.length) return <Loading />;
  if (page.status === "error" && !page.items.length)
    return (
      <Message
        title="Không tải được danh sách"
        error
        action={
          <Button type="button" className="button" onClick={loadMore}>
            Thử lại
          </Button>
        }
      >
        {page.error}
      </Message>
    );
  return (
    <>
      {page.items.length > 0 && (
        <PostRowsList
          page={page}
          user={user}
          change={change ?? pages.apply}
          threaded={threaded}
          freshIds={freshIds}
        />
      )}
      {page.items.length === 0 && !page.next && (
        <Message title={empty} action={action}>
          {hint}
        </Message>
      )}
      <PageMore page={page} loadMore={loadMore} threaded={threaded} />
    </>
  );
}
