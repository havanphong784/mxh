import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { lazy, Suspense, useEffect } from "react";
import { sessionClient } from "@/shared/api/client";
import { VIEW_TRANSITION } from "@/shared/lib/motion";
import { usePointerEffects } from "@/shared/lib/pointer-effects";
import { safeReturn } from "@/shared/routing/routes";
import { Logo } from "@/shared/ui/brand";
import { Button } from "@/shared/ui/button";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";
import { Auth } from "../features/auth/index";
import { Shell } from "./shell";
import { useNavigation } from "./use-navigation";
import { useRealtime } from "./use-realtime";
import { useSession } from "./use-session";

const Social = lazy(() => import("../features/social/index").then((m) => ({ default: m.Social })));
const People = lazy(() => import("../features/people/index").then((m) => ({ default: m.People })));
const NotificationsPage = lazy(() =>
  import("../features/inbox/notifications/index").then((m) => ({ default: m.NotificationsPage })),
);
const MessagesPage = lazy(() =>
  import("../features/inbox/messages/index").then((m) => ({ default: m.MessagesPage })),
);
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
  const { navigate, pageRoot, route } = useNavigation();
  const { user, phase, login, logout, setUser, ending, logoutError, retryStartup } =
    useSession(navigate);
  useRealtime(user?.id);
  useEffect(() => {
    if (phase !== "ready") return;
    if (route.private && !user)
      navigate(`/login?${new URLSearchParams({ next: route.path })}`, true);
    if (route.area === "auth" && user)
      navigate(safeReturn(new URLSearchParams(route.path.split("?")[1]).get("next")), true);
  }, [route.private, route.area, route.path, navigate, phase, user]);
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
