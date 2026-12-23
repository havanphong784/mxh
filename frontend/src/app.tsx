import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { FormEvent, ReactNode } from "react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, apiOrigin, sessionClient } from "./api";
import { Auth } from "./auth";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { Input } from "./components/ui/input";
import { RollingCount } from "./components/ui/RollingCount";
import type { IconName } from "./icons";
import { SPRING_TACTILE, VIEW_TRANSITION } from "./lib/motion";
import { usePointerEffects } from "./lib/pointer-effects";
import { queryClient } from "./lib/query-client";
import { emitRealtime, subscribeRealtime } from "./lib/realtime-bus";
import { bindTypingSocket, createSocketRecovery } from "./realtime";
import { resolveRoute, safeReturn } from "./routes";
import type { AuthResult, User } from "./session";
import { useAuthStore } from "./stores/auth.store";
import { useInboxStore } from "./stores/inbox.store";
import { SoundToggle, ThemeToggle } from "./theme";
import { Avatar, Icon, Logo } from "./ui";

const Social = lazy(() => import("./social/index").then((m) => ({ default: m.Social })));
const People = lazy(() => import("./people/index").then((m) => ({ default: m.People })));
const NotificationsPage = lazy(() =>
  import("./notifications/index").then((m) => ({ default: m.NotificationsPage })),
);
const MessagesPage = lazy(() =>
  import("./messages/index").then((m) => ({ default: m.MessagesPage })),
);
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
const titles: Record<string, string> = {
  "/": "Bảng tin",
  "/explore": "Khám phá",
  "/search": "Tìm kiếm",
  "/bookmarks": "Bài viết đã lưu",
  "/likes": "Bài viết đã thích",
  "/compose": "Viết bài",
  "/login": "Đăng nhập",
  "/register": "Tạo tài khoản",
  "/verify-otp": "Xác minh email",
  "/forgot-password": "Quên mật khẩu",
  "/reset-password": "Đặt lại mật khẩu",
};

function Loading({ text = "Đang tải nội dung…" }: { text?: string }) {
  return (
    <div className="shell-wait" role="status">
      <span className="spinner" />
      {text}
    </div>
  );
}

export function App() {
  usePointerEffects();
  const routerLocation = useLocation();
  const routerNavigate = useNavigate();
  const location = routerLocation.pathname + routerLocation.search;
  const phase = useAuthStore((state) => state.phase);
  const user = useAuthStore((state) => state.user);
  const startup = useAuthStore((state) => state.startup);
  const logoutError = useAuthStore((state) => state.logoutError);
  const ending = useAuthStore((state) => state.ending);
  const setSession = useAuthStore((state) => state.setSession);
  const storeSetUser = useAuthStore((state) => state.setUser);
  const storeLogin = useAuthStore((state) => state.login);
  const retryStartup = useAuthStore((state) => state.retryStartup);
  const bumpStartup = useAuthStore((state) => state.bumpStartup);
  const setEnding = useAuthStore((state) => state.setEnding);
  const setLogoutError = useAuthStore((state) => state.setLogoutError);
  const authEpoch = useRef(0);
  const pageRoot = useRef<HTMLDivElement>(null);
  const route = resolveRoute(location);
  useEffect(() => {
    const receive = (event: Event) => {
      const detail = (event as CustomEvent<{ event?: unknown; data?: unknown }>).detail;
      if (typeof detail?.event === "string") emitRealtime(detail.event, detail.data);
    };
    window.addEventListener("mxh:realtime", receive);
    return () => window.removeEventListener("mxh:realtime", receive);
  }, []);
  const navigate = useCallback(
    (to: string, replace = false) => {
      if (
        !to.startsWith("/") ||
        to.startsWith("//") ||
        to.includes("\\") ||
        window.location.pathname + window.location.search === to
      )
        return;
      void routerNavigate(to, { replace });
      window.scrollTo(0, 0);
    },
    [routerNavigate],
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: startup explicitly retries session initialization after a connection failure.
  useEffect(() => {
    let active = true;
    const epoch = authEpoch.current;
    const clear = sessionClient.onExpired((reason) => {
      authEpoch.current += 1;
      queryClient.clear();
      useInboxStore.getState().reset();
      setSession("ready", null);
      if (reason === "peer") bumpStartup();
    });
    const controller = new AbortController();
    async function start() {
      try {
        const token = await sessionClient.refresh();
        if (!active || authEpoch.current !== epoch) return;
        const account = token ? await api<User>("/auth/me", { signal: controller.signal }) : null;
        if (active && authEpoch.current === epoch) setSession("ready", account);
      } catch {
        if (active && authEpoch.current === epoch) setSession("error", null);
      }
    }
    void start();
    return () => {
      active = false;
      controller.abort();
      clear();
    };
  }, [startup, setSession, bumpStartup]);
  useEffect(() => {
    if (!user?.id) return;
    const socket = io(apiOrigin || window.location.origin, {
      auth: (callback) => callback({ token: sessionClient.getToken() }),
    });
    const relay = (event: string, data: unknown) => {
      emitRealtime(event, data);
      if (
        event === "connect" ||
        event.startsWith("conversation:") ||
        event.startsWith("notification:")
      ) {
        void queryClient.invalidateQueries({ queryKey: ["inbox"] });
      }
    };
    const unbindTyping = bindTypingSocket(socket);
    socket.onAny(relay);
    socket.on("connect", () => relay("connect", null));
    const recovery = createSocketRecovery(socket, sessionClient.refresh);
    socket.on("connect", recovery.connected);
    socket.on("connect_error", () => {
      void recovery.recover();
    });
    socket.on("disconnect", (reason) => {
      relay("disconnect", null);
      if (reason === "io server disconnect") void recovery.recover();
    });
    return () => {
      unbindTyping();
      relay("disconnect", null);
      recovery.dispose();
      socket.offAny(relay);
      socket.off();
      socket.disconnect();
    };
  }, [user?.id]);
  useEffect(() => {
    if (phase !== "ready") return;
    if (route.private && !user)
      navigate(`/login?${new URLSearchParams({ next: route.path })}`, true);
    if (route.area === "auth" && user)
      navigate(safeReturn(new URLSearchParams(route.path.split("?")[1]).get("next")), true);
  }, [route.private, route.area, route.path, navigate, phase, user]);
  useEffect(() => {
    const pathname = route.path.split("?")[0];
    const title =
      titles[pathname] ??
      (route.area === "inbox"
        ? pathname === "/notifications"
          ? "Thông báo"
          : "Tin nhắn"
        : route.area === "people"
          ? pathname === "/settings"
            ? "Cài đặt"
            : "Hồ sơ"
          : "");
    document.title = title ? `${title} · MXH` : "MXH";
  }, [route.path, route.area]);

  const intercept = useCallback(
    (event: globalThis.MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (
        !anchor ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.getAttribute("href")?.startsWith("#")
      )
        return;
      const url = new URL(anchor.href);
      if (url.origin !== window.location.origin) return;
      event.preventDefault();
      navigate(url.pathname + url.search, anchor.dataset.replace === "true");
    },
    [navigate],
  );
  useEffect(() => {
    const root = pageRoot.current;
    if (!root) return;
    root.addEventListener("click", intercept);
    return () => root.removeEventListener("click", intercept);
  }, [intercept]);
  function setUser(next: User | null) {
    authEpoch.current += 1;
    if (!next) {
      queryClient.clear();
      useInboxStore.getState().reset();
    }
    storeSetUser(next);
  }
  function login(result: AuthResult) {
    authEpoch.current += 1;
    queryClient.clear();
    useInboxStore.getState().reset();
    storeLogin(result);
  }
  function logout() {
    setEnding(true);
    setLogoutError("");
    void api("/auth/logout", { method: "POST", auth: false })
      .then(() => {
        setUser(null);
        navigate("/login", true);
      })
      .catch(() => setLogoutError("Chưa đăng xuất được. Hãy kiểm tra kết nối và thử lại."))
      .finally(() => setEnding(false));
  }

  const viewKey =
    route.area === "inbox"
      ? route.path.split("?")[0] === "/notifications"
        ? "notifications"
        : "messages"
      : route.area;
  let page: ReactNode;
  if (phase === "loading" || (phase === "ready" && route.private && !user))
    page = (
      <main id="noi-dung">
        <Loading text="Đang kiểm tra phiên đăng nhập…" />
      </main>
    );
  else if (route.area === "auth")
    page = <Auth key={route.path} path={route.path} onLogin={login} navigate={navigate} />;
  else if (phase === "error" && route.private)
    page = (
      <main id="noi-dung" className="shell-failure">
        <Logo />
        <h1>Không kết nối được</h1>
        <p>MXH chưa thể kiểm tra phiên đăng nhập của bạn.</p>
        <Button className="button button-primary" onClick={retryStartup}>
          Thử lại
        </Button>{" "}
        <a className="button" href="/explore">
          Xem bài viết công khai
        </a>
      </main>
    );
  else
    page = (
      <Shell
        key={user?.id ?? "anonymous"}
        route={route.path}
        user={user}
        navigate={navigate}
        logout={logout}
        logoutError={logoutError}
        ending={ending}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={viewKey}
            className="fx-view-stage"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={VIEW_TRANSITION}
          >
            <ErrorBoundary resetKey={route.path}>
              <Suspense fallback={<Loading />}>
                {route.area === "social" && <Social path={route.path} user={user} />}
                {route.area === "people" && (
                  <People
                    path={route.path}
                    user={user}
                    onUser={(next) => {
                      if (!next || sessionClient.getToken()) setUser(next);
                    }}
                  />
                )}
                {route.area === "inbox" &&
                  (route.path.split("?")[0] === "/notifications" ? (
                    <NotificationsPage user={user} />
                  ) : (
                    <MessagesPage path={route.path} user={user} />
                  ))}
                {route.area === "missing" && (
                  <section className="shell-failure">
                    <h1>Không tìm thấy trang</h1>
                    <p>Đường dẫn có thể đã thay đổi hoặc không còn tồn tại.</p>
                    <a href="/explore" className="button button-primary">
                      Khám phá bài viết
                    </a>
                  </section>
                )}
              </Suspense>
            </ErrorBoundary>
          </m.div>
        </AnimatePresence>
      </Shell>
    );
  return (
    <div ref={pageRoot}>
      <div className="pointer-aura" aria-hidden="true">
        <span className="pointer-aura-orb pointer-aura-soft" data-pointer-orb="soft" />
        <span className="pointer-aura-orb pointer-aura-core" data-pointer-orb="core" />
      </div>
      <a className="skip" href="#noi-dung">
        Đi tới nội dung
      </a>
      {page}
    </div>
  );
}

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

function Shell({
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
  const counts = useInboxStore((state) => state.counts);
  const setCount = useInboxStore((state) => state.setCount);
  // biome-ignore lint/correctness/useExhaustiveDependencies: navigation refreshes unread counts to reconcile server changes while the socket was unavailable.
  useEffect(() => {
    if (!user?.id) return;
    let live = true;
    const versions = { mail: 0, bell: 0 };
    function refresh() {
      const update = (key: keyof typeof versions, endpoint: string) => {
        const ticket = ++versions[key];
        void api<{ count: number }>(endpoint)
          .then((result) => {
            if (live && versions[key] === ticket) setCount(key, result.count);
          })
          .catch(() => {});
      };
      update("mail", "/conversations/unread-count");
      update("bell", "/notifications/unread-count");
    }
    const unsubscribe = subscribeRealtime((detail) => {
      if (detail.event === "connect") void refresh();
      const key =
        detail.event === "conversation:unread-count"
          ? "mail"
          : detail.event === "notification:unread-count"
            ? "bell"
            : null;
      const count = (detail.data as { count?: number } | null)?.count;
      if (key && typeof count === "number") {
        versions[key]++;
        setCount(key, count);
      }
    });
    void refresh();
    return () => {
      live = false;
      unsubscribe();
    };
  }, [user?.id, pathname, setCount]);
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
