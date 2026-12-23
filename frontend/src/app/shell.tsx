import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { User } from "@/shared/api/session";
import { SPRING_TACTILE } from "@/shared/lib/motion";
import { Badge } from "@/shared/ui/badge";
import { Avatar, Icon, Logo } from "@/shared/ui/brand";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import type { IconName } from "@/shared/ui/icons";
import { Input } from "@/shared/ui/input";
import { RollingCount } from "@/shared/ui/RollingCount";
import { SoundToggle, ThemeToggle } from "@/shared/ui/theme";
import { useUnreadCounts } from "./use-unread-counts";

type NavItem = [url: string, label: string, icon: IconName];
const topLinks: NavItem[] = [
  ["/", "Bảng tin", "home"],
  ["/explore", "Khám phá", "compass"],
  ["/notifications", "Thông báo", "bell"],
  ["/messages", "Tin nhắn", "mail"],
];
const personalLinks: NavItem[] = [
  ["/bookmarks", "Đã lưu", "bookmark"],
  ["/likes", "Đã thích", "heart"],
  ["/settings", "Cài đặt", "settings"],
];
function WorkspaceSearch({ route, navigate }: { route: string; navigate: (path: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const query = new URLSearchParams(route.split("?")[1]).get("q") ?? "";

  function submit(event: FormEvent) {
    event.preventDefault();
    const term = input.current?.value.trim();
    if (term) navigate(`/search?${new URLSearchParams({ q: term })}`);
  }

  return (
    /* biome-ignore lint/a11y/useSemanticElements: The search landmark is a native form with submit behavior. */
    <form onSubmit={submit} className="workspace-search" role="search">
      <Button type="submit" variant="ghost" size="icon" aria-label="Tìm kiếm">
        <Icon name="search" size={18} />
      </Button>
      <Input
        ref={input}
        aria-label="Tìm bài viết và tài khoản"
        type="search"
        placeholder="Tìm kiếm"
        defaultValue={query}
        maxLength={100}
      />
    </form>
  );
}

function PhoneMoreMenu({
  user,
  profile,
  logout,
  ending,
  links,
  navLink,
}: {
  user: User | null;
  profile: string;
  logout: () => void;
  ending: boolean;
  links: NavItem[];
  navLink: (link: NavItem, pillGroup?: "rail-nav-pill" | "phone-nav-pill") => ReactNode;
}) {
  const [more, setMore] = useState(false);
  const morePanel = useRef<HTMLDivElement>(null);
  const moreToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!more) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!morePanel.current?.contains(target) && !moreToggle.current?.contains(target))
        setMore(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMore(false);
      moreToggle.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [more]);

  return (
    <>
      <nav className="phone-nav" aria-label="Điều hướng trên điện thoại">
        {links.map((link) => navLink(link, "phone-nav-pill"))}
        {user && (
          <Button
            variant="ghost"
            ref={moreToggle}
            type="button"
            className="nav-link"
            onClick={() => setMore((value) => !value)}
            aria-expanded={more}
            aria-controls="phone-more"
          >
            <Icon name={more ? "close" : "menu"} />
            <span>Thêm</span>
          </Button>
        )}
      </nav>
      <AnimatePresence>
        {user && more && (
          <m.div
            key="phone-more"
            ref={morePanel}
            id="phone-more"
            className="phone-more"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={SPRING_TACTILE}
          >
            <a className="button button-primary" href="/compose">
              <Icon name="plus" />
              Viết bài
            </a>
            {personalLinks.map((link) => navLink(link))}
            {navLink([profile, "Hồ sơ", "person"])}
            <Button
              variant="ghost"
              type="button"
              className="nav-link"
              onClick={() => {
                logout();
                setMore(false);
              }}
              disabled={ending}
            >
              <Icon name="exit" />
              Đăng xuất
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Shell({
  route,
  user,
  navigate,
  logout,
  logoutError,
  ending,
  children,
}: {
  route: string;
  user: User | null;
  navigate: (path: string) => void;
  logout: () => void;
  logoutError: string;
  ending: boolean;
  children: ReactNode;
}) {
  const pathname = route.split("?")[0];
  const counts = useUnreadCounts(user?.id, pathname);
  const links = user ? topLinks : topLinks.slice(0, 2);
  const profile = user ? `/profile/${encodeURIComponent(user.username)}` : "/login";
  const wide = pathname.startsWith("/messages");
  function navLink([url, label, icon]: NavItem, pillGroup?: "rail-nav-pill" | "phone-nav-pill") {
    const active = pathname === url || (url !== "/" && pathname.startsWith(`${url}/`));
    const count = counts[icon as keyof typeof counts];
    return (
      <a
        className={active ? "nav-link active" : "nav-link"}
        href={url}
        key={url}
        aria-current={active ? "page" : undefined}
        aria-label={count > 0 ? `${label}, ${count} chưa đọc` : undefined}
        title={label}
      >
        {active && pillGroup && (
          <m.span
            layoutId={pillGroup}
            className={
              pillGroup === "phone-nav-pill"
                ? "nav-active-pill nav-active-pill-phone"
                : "nav-active-pill"
            }
            aria-hidden="true"
            transition={SPRING_TACTILE}
          />
        )}
        <Icon name={icon} active={active} />
        <span>{label}</span>
        {count > 0 && (
          <Badge className="nav-count" aria-hidden="true">
            <RollingCount value={count} format={(n) => (n > 99 ? "99+" : String(n))} />
          </Badge>
        )}
      </a>
    );
  }
  return (
    <div className={wide ? "workspace workspace-wide" : "workspace"}>
      <aside className="rail">
        <Logo />
        <nav aria-label="Điều hướng chính" className="rail-nav">
          {links.map((link) => navLink(link, "rail-nav-pill"))}
          {user && (
            <div className="rail-personal">
              {personalLinks.map((link) => navLink(link, "rail-nav-pill"))}
            </div>
          )}
        </nav>
        {user ? (
          <>
            <a className="button button-primary rail-write" href="/compose">
              <Icon name="plus" size={19} />
              <span>Viết bài</span>
            </a>
            <div className="rail-account">
              <a href={profile}>
                <Avatar user={user} />
                <span>
                  <strong>{user.displayName}</strong>
                  <small>@{user.username}</small>
                </span>
              </a>
              <Button
                variant="ghost"
                size="icon"
                className="icon-button"
                type="button"
                onClick={logout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                disabled={ending}
              >
                <Icon name="exit" size={18} />
              </Button>
            </div>
          </>
        ) : (
          <a className="button button-primary rail-write" href="/login">
            <span>Đăng nhập</span> <Icon name="arrow" size={18} />
          </a>
        )}
      </aside>
      <div className="workspace-body">
        <header className="workspace-top">
          <div className="mobile-brand">
            <Logo />
          </div>
          <WorkspaceSearch key={route} route={route} navigate={navigate} />
          <div className="workspace-toggles">
            <SoundToggle />
            <ThemeToggle />
          </div>
          <a
            className="top-profile"
            href={profile}
            aria-label={user ? "Hồ sơ của bạn" : "Đăng nhập"}
            title={user ? "Hồ sơ của bạn" : "Đăng nhập"}
          >
            {user ? <Avatar user={user} /> : <Icon name="person" />}
          </a>
        </header>
        <div className="workspace-grid">
          <main id="noi-dung" className="workspace-content" tabIndex={-1}>
            {logoutError && (
              <p className="notice is-error" role="alert">
                {logoutError}
              </p>
            )}
            {children}
          </main>
          {!wide && (
            <aside className="workspace-side" aria-label="Gợi ý điều hướng">
              <Card asChild className="side-block side-feature">
                <section>
                  <span className="side-symbol">
                    <Icon name="person" size={20} />
                  </span>
                  <h2>Kết nối bạn bè</h2>
                  <p>Theo dõi bạn bè để xem bài viết mới của họ trong bảng tin.</p>
                  <a href="/people">
                    Tìm tài khoản <Icon name="arrow" size={16} />
                  </a>
                </section>
              </Card>
              {user && (
                <Card asChild className="side-block side-saved">
                  <section>
                    <span className="side-symbol">
                      <Icon name="bookmark" size={20} />
                    </span>
                    <h2>Bài viết đã lưu</h2>
                    <p>Đọc lại những bài viết bạn đã đánh dấu.</p>
                    <a href="/bookmarks">
                      Xem tất cả <Icon name="arrow" size={16} />
                    </a>
                  </section>
                </Card>
              )}
              <p className="side-footer">
                MXH <span>·</span> Tiếng Việt
              </p>
            </aside>
          )}
        </div>
      </div>
      <PhoneMoreMenu
        key={route}
        user={user}
        profile={profile}
        logout={logout}
        ending={ending}
        links={links}
        navLink={navLink}
      />
    </div>
  );
}
