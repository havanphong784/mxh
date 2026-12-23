import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { resolveRoute } from "@/shared/routing/routes";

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

export function useNavigation() {
  const routerLocation = useLocation();
  const routerNavigate = useNavigate();
  const location = routerLocation.pathname + routerLocation.search;
  const pageRoot = useRef<HTMLDivElement>(null);
  const route = resolveRoute(location);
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
  return { navigate, pageRoot, route };
}
