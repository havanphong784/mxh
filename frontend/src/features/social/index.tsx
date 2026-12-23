import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import type { User } from "@/shared/api/session";
import { SPRING_TACTILE } from "@/shared/lib/motion";
import { subscribeRealtime } from "@/shared/realtime/bus";
import { Button } from "@/shared/ui/button";
import {
  SearchHeader,
  SearchPanel,
  SearchResultsHeading,
  SearchStateCard,
  searchPeopleHref,
} from "../search/ui";
import { Composer } from "./composer";
import type { SocialRoute, Toggle } from "./model";
import { resolveSocial } from "./model";
import { usePostPages } from "./requests";
import { Icon, Message } from "./ui";
import "./social.css";
import { Heading } from "./heading";
import { DetailScreen } from "./post-detail";
import { PageRows } from "./post-rows";

const listing = {
  home: {
    title: "Bảng tin",
    description: "Bài viết mới từ những người bạn theo dõi.",
    empty: "Dòng thời gian còn trống",
    hint: "Theo dõi thêm người để thấy bài viết của họ ở đây.",
  },
  explore: {
    title: "Khám phá",
    description: "Đọc những bài viết công khai từ cộng đồng.",
    empty: "Không có bài viết để hiển thị",
    hint: "Thử đổi bộ lọc hoặc quay lại sau.",
  },
  search: {
    title: "Tìm kiếm",
    description: "Tìm bài viết và tài khoản trong cộng đồng.",
    empty: "Không tìm thấy bài viết",
    hint: "Thử một từ khóa khác, bỏ lọc tệp đính kèm hoặc tìm trong Tài khoản.",
  },
  bookmarks: {
    title: "Bài đã lưu",
    description: "Một chỗ để giữ lại những bài bạn muốn đọc sau.",
    empty: "Chưa có bài đã lưu",
    hint: "Bấm biểu tượng lưu dưới bài viết để thêm vào đây.",
  },
  likes: {
    title: "Bài đã thích",
    description: "Xem lại những bài viết bạn đã bấm thích.",
    empty: "Chưa có bài đã thích",
    hint: "Những bài bạn bấm thích sẽ xuất hiện ở đây.",
  },
} as const;
type ListingView = keyof typeof listing;

function isListingRoute(route: SocialRoute): route is SocialRoute & { view: ListingView } {
  return route.view in listing;
}

function SignIn({
  description = "Bạn cần đăng nhập để dùng tính năng này.",
}: {
  description?: string;
}) {
  return (
    <Message
      title="Bạn chưa đăng nhập"
      action={
        <Button asChild className="button button-primary">
          <a href="/login">Đăng nhập</a>
        </Button>
      }
    >
      {description}
    </Message>
  );
}

function PostListing({
  endpoint,
  user,
  view,
}: {
  endpoint: string;
  user: User | null;
  view: keyof typeof listing;
}) {
  const collection: Toggle | undefined =
    view === "bookmarks" ? "bookmark" : view === "likes" ? "like" : undefined;
  const pages = usePostPages(endpoint, Boolean(user), false, collection);
  const { empty, hint } = listing[view];
  const [latest, setLatest] = useState(false);
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const seenVersion = useRef(0);
  useEffect(() => {
    if (view !== "home" || !user) return;
    return subscribeRealtime((detail) => {
      if (detail.event === "feed:new-post") {
        seenVersion.current++;
        setLatest(true);
      }
    });
  }, [view, user]);
  return (
    <>
      {view === "home" &&
        (user ? (
          <Composer
            inline
            user={user}
            onCreated={(created) => {
              setFreshIds((current) => new Set(current).add(created.id));
              pages.prepend(created);
            }}
          />
        ) : (
          <div className="social-guest-note">
            <span>Đăng nhập để xem bài từ người bạn theo dõi.</span>
            <a href="/login">
              Đăng nhập <Icon name="arrow" />
            </a>
          </div>
        ))}
      <AnimatePresence initial={false}>
        {latest && (
          <m.div
            key="fresh-banner"
            className="social-more social-fresh-banner"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={SPRING_TACTILE}
          >
            <Button
              type="button"
              className="button"
              onClick={() => {
                const version = seenVersion.current;
                void pages.reload().then((ok) => {
                  if (ok && version === seenVersion.current) setLatest(false);
                });
              }}
            >
              Xem bài viết mới
            </Button>
          </m.div>
        )}
      </AnimatePresence>
      <PageRows
        pages={pages}
        user={user}
        empty={empty}
        freshIds={freshIds}
        hint={view === "home" && !user ? "Quay lại sau để xem những bài công khai mới." : hint}
        action={
          view === "home" && user ? (
            <Button asChild className="button">
              <a href="/explore">
                Khám phá cộng đồng <Icon name="arrow" />
              </a>
            </Button>
          ) : view === "search" ? (
            <Button asChild className="button">
              <a
                href={searchPeopleHref(new URLSearchParams(endpoint.split("?")[1]).get("q") ?? "")}
              >
                Tìm trong Tài khoản <Icon name="arrow" />
              </a>
            </Button>
          ) : undefined
        }
      />
    </>
  );
}

function ComposeScreen({
  route,
  user,
  routeKey,
}: {
  route: SocialRoute;
  user: User | null;
  routeKey: string;
}) {
  const placement = route.placement ?? {};
  const title = placement.parentId
    ? "Viết lời trả lời"
    : placement.quotedPostId
      ? "Trích dẫn bài viết"
      : "Viết bài mới";
  const text = placement.parentId
    ? "Tiếp nối cuộc trò chuyện."
    : placement.quotedPostId
      ? "Chia sẻ bài viết và thêm góc nhìn của bạn."
      : "Chia sẻ suy nghĩ, hình ảnh hoặc một đoạn ghi âm.";
  return (
    <div className="social-slice" key={routeKey}>
      <Heading title={title} text={text} back="/" />
      {user ? <Composer user={user} placement={placement} /> : <SignIn />}
    </div>
  );
}

function MissingScreen() {
  return (
    <div className="social-slice">
      <Heading title="Không tìm thấy trang" back="/" />
    </div>
  );
}

function ListingBody({
  route,
  user,
}: {
  route: SocialRoute & { view: ListingView };
  user: User | null;
}) {
  if (route.requiresUser && !user) return <SignIn />;
  if (route.endpoint)
    return <PostListing endpoint={route.endpoint} user={user} view={route.view} />;
  return (
    <SearchStateCard
      icon="search"
      title={route.q ? "Từ khóa chưa hợp lệ" : "Tìm bài viết trong cộng đồng"}
      description={
        route.q
          ? "Nhập từ 2 đến 100 ký tự để tìm bài viết."
          : "Nhập ít nhất 2 ký tự để bắt đầu tìm kiếm bài viết."
      }
      actions={
        <Button asChild className="button">
          <a href="/people">Tìm tài khoản</a>
        </Button>
      }
    />
  );
}

function ListingScreen({
  route,
  user,
  routeKey,
}: {
  route: SocialRoute & { view: ListingView };
  user: User | null;
  routeKey: string;
}) {
  const view = route.view;
  const { title, description } = listing[view];
  const endpoint = route.endpoint;
  const heading = view === "home" && !user ? "Bài viết công khai mới từ cộng đồng." : description;
  if (view === "search" || view === "explore") {
    return (
      <div className="social-slice" key={routeKey}>
        <SearchHeader
          title={title}
          description={description}
          headingId={view === "search" ? "social-search-title" : "social-explore-title"}
        />
        <SearchPanel
          mode={view === "search" ? "posts" : "explore"}
          query={route.q ?? ""}
          mediaOnly={Boolean(route.mediaOnly)}
        />
        {view === "search" && endpoint && (
          <SearchResultsHeading
            title={`Kết quả cho “${route.q}”`}
            description={route.mediaOnly ? "Đang lọc bài có tệp đính kèm." : undefined}
          />
        )}
        <ListingBody route={route} user={user} />
      </div>
    );
  }
  return (
    <div className="social-slice" key={routeKey}>
      <Heading title={title} text={heading} />
      <ListingBody route={route} user={user} />
    </div>
  );
}

export function Social({ path, user }: { path: string; user: User | null }) {
  const route = resolveSocial(path, Boolean(user));
  const routeKey = `${path}\n${user?.id ?? ""}`;
  if (route.view === "detail" && route.postId)
    return <DetailScreen key={routeKey} postId={route.postId} user={user} />;
  if (route.view === "compose")
    return <ComposeScreen route={route} user={user} routeKey={routeKey} />;
  if (!isListingRoute(route)) return <MissingScreen />;
  return <ListingScreen route={route} user={user} routeKey={routeKey} />;
}

export { UserTimeline } from "./user-timeline";
