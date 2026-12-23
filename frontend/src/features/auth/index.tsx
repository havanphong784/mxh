import type { FormEvent } from "react";
import { useState } from "react";
import { api } from "@/shared/api/client";
import type { AuthResult } from "@/shared/api/session";
import { safeReturn } from "@/shared/routing/routes";
import { Icon, Logo } from "@/shared/ui/brand";
import { ThemeToggle } from "@/shared/ui/theme";
import { carryPath, completeAuthAction } from "./actions";
import { AuthPanel } from "./auth-panel";

const info = {
  "/login": ["Đăng nhập", "Tiếp tục theo dõi những người và câu chuyện bạn quan tâm."],
  "/register": ["Tạo tài khoản", "Chọn tên hiển thị và tên người dùng để bắt đầu."],
  "/verify-otp": ["Xác minh email", "Nhập mã 6 chữ số đã gửi vào hộp thư của bạn."],
  "/forgot-password": ["Quên mật khẩu", "Nhập email tài khoản để nhận mã đặt lại mật khẩu."],
  "/reset-password": ["Đặt lại mật khẩu", "Nhập mã trong email và chọn một mật khẩu mới."],
} as const;

export function Auth({
  path,
  onLogin,
  navigate,
}: {
  path: string;
  onLogin: (result: AuthResult) => void;
  navigate: (path: string, replace?: boolean) => void;
}) {
  const [route, query] = path.split("?");
  const params = new URLSearchParams(query);
  const next = safeReturn(params.get("next"));
  const [email, setEmail] = useState(() => params.get("email") ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [title, subtitle] = info[route as keyof typeof info] ?? info["/login"];
  const carry = (to: string) => carryPath(to, email, next);
  const post = <T,>(suffix: string, body: object) =>
    api<T>(`/auth${suffix}`, { method: "POST", body, auth: false });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await completeAuthAction({
        route,
        email,
        values: new FormData(event.currentTarget),
        next,
        post,
        onLogin,
        navigate,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể kết nối. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await post("/resend-otp", { email: email.trim() });
      setMessage("Đã gửi lại mã. Hãy kiểm tra email.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không gửi được mã. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gate-page">
      <header className="gate-head">
        <Logo />
        <div className="gate-head-actions">
          <ThemeToggle />
          <a className="text-link" href="/explore">
            Khám phá bài viết <Icon name="arrow" size={17} />
          </a>
        </div>
      </header>
      <main id="noi-dung" className="gate-main" tabIndex={-1}>
        <aside className="gate-story">
          <div>
            <p className="story-title">
              Một chỗ để <br />
              trò chuyện<span>.</span>
            </p>
            <p>
              Đọc điều bạn quan tâm. Viết điều bạn muốn chia sẻ. Nối tiếp câu chuyện trong tin nhắn.
            </p>
          </div>
          <div className="story-chat" aria-hidden="true">
            <span className="story-bubble">
              <Icon name="heart" active size={58} />
            </span>
            <span className="story-bubble story-reply">
              <i />
              <i />
              <i />
            </span>
          </div>
        </aside>
        <AuthPanel
          route={route}
          title={title}
          subtitle={subtitle}
          email={email}
          setEmail={setEmail}
          busy={busy}
          message={message}
          error={error}
          showReset={params.get("reset") === "1"}
          carry={carry}
          onSubmit={submit}
          onResend={resend}
        />
      </main>
      <footer className="gate-caption">
        <span>MXH</span>
        <span>Mạng xã hội · Tiếng Việt</span>
      </footer>
    </div>
  );
}
