import type { FormEvent } from "react";
import { useState } from "react";
import { api } from "./api";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { safeReturn } from "./routes";
import type { AuthResult } from "./session";
import { ThemeToggle } from "./theme";
import { Icon, Logo } from "./ui";

const info = {
  "/login": ["Đăng nhập", "Tiếp tục theo dõi những người và câu chuyện bạn quan tâm."],
  "/register": ["Tạo tài khoản", "Chọn tên hiển thị và tên người dùng để bắt đầu."],
  "/verify-otp": ["Xác minh email", "Nhập mã 6 chữ số đã gửi vào hộp thư của bạn."],
  "/forgot-password": ["Quên mật khẩu", "Nhập email tài khoản để nhận mã đặt lại mật khẩu."],
  "/reset-password": ["Đặt lại mật khẩu", "Nhập mã trong email và chọn một mật khẩu mới."],
} as const;

type AuthPost = <T>(suffix: string, body: object) => Promise<T>;

async function completeAuthAction({
  route,
  email,
  values,
  next,
  post,
  onLogin,
  navigate,
}: {
  route: string;
  email: string;
  values: FormData;
  next: string;
  post: AuthPost;
  onLogin: (result: AuthResult) => void;
  navigate: (path: string, replace?: boolean) => void;
}) {
  const body = { email: email.trim() };
  const value = (key: string) => String(values.get(key) ?? "");
  switch (route) {
    case "/login": {
      const result = await post<AuthResult>(route, { ...body, password: value("password") });
      onLogin(result);
      navigate(next, true);
      return;
    }
    case "/verify-otp": {
      const result = await post<AuthResult>(route, { ...body, code: value("code") });
      onLogin(result);
      navigate(next, true);
      return;
    }
    case "/register": {
      const result = await post<{ email: string }>(route, {
        ...body,
        displayName: value("displayName"),
        username: value("username"),
        password: value("password"),
      });
      navigate(`${carryPath("/verify-otp", result.email, next)}`);
      return;
    }
    case "/reset-password":
      await post(route, {
        ...body,
        code: value("code"),
        newPassword: value("password"),
      });
      navigate(`${carryPath("/login", email, next)}&reset=1`, true);
      return;
    default:
      await post(route, body);
      navigate(carryPath("/reset-password", email, next));
  }
}

function carryPath(to: string, address: string, next: string) {
  return `${to}?${new URLSearchParams({ email: address.trim(), next })}`;
}

function RegistrationFields() {
  return (
    <>
      <label htmlFor="auth-display-name">
        Tên hiển thị
        <Input
          id="auth-display-name"
          name="displayName"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
        />
      </label>
      <label htmlFor="auth-username">
        Tên người dùng
        <Input
          id="auth-username"
          name="username"
          autoComplete="username"
          pattern="[A-Za-z0-9_]{3,30}"
          title="3–30 chữ cái, chữ số hoặc dấu gạch dưới"
          minLength={3}
          maxLength={30}
          required
        />
      </label>
    </>
  );
}

function AuthEmailField({ email, setEmail }: { email: string; setEmail: (email: string) => void }) {
  return (
    <label htmlFor="auth-email">
      Email
      <Input
        id="auth-email"
        type="email"
        name="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="email"
        placeholder="ban@example.com"
        required
        maxLength={255}
      />
    </label>
  );
}

function AuthCodeField() {
  return (
    <label htmlFor="auth-code">
      Mã xác minh
      <Input
        id="auth-code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
      />
    </label>
  );
}

function AuthPasswordField({ login, reset }: { login: boolean; reset: boolean }) {
  return (
    <label htmlFor="auth-password">
      {reset ? "Mật khẩu mới" : "Mật khẩu"}
      <Input
        id="auth-password"
        type="password"
        name="password"
        autoComplete={login ? "current-password" : "new-password"}
        minLength={login ? 6 : 8}
        maxLength={100}
        pattern={login ? undefined : "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,100}"}
        required
        aria-describedby={!login ? "password-hint" : undefined}
      />
      {!login && (
        <small id="password-hint">Ít nhất 8 ký tự, có chữ hoa, chữ thường và chữ số.</small>
      )}
    </label>
  );
}

function AuthSubmitButton({ route, busy }: { route: string; busy: boolean }) {
  const label =
    route === "/login"
      ? "Đăng nhập"
      : route === "/register"
        ? "Tạo tài khoản"
        : route === "/verify-otp"
          ? "Xác minh email"
          : route === "/reset-password"
            ? "Lưu mật khẩu mới"
            : "Gửi mã đặt lại";
  return (
    <Button type="submit" className="button button-primary gate-submit" disabled={busy}>
      {busy ? "Đang xử lý…" : label} {!busy && <Icon name="arrow" size={18} />}
    </Button>
  );
}

function AuthFields({
  route,
  email,
  setEmail,
  busy,
  carry,
  onSubmit,
}: {
  route: string;
  email: string;
  setEmail: (email: string) => void;
  busy: boolean;
  carry: (to: string) => string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const login = route === "/login";
  const register = route === "/register";
  const verify = route === "/verify-otp";
  const reset = route === "/reset-password";
  return (
    <form onSubmit={onSubmit}>
      {register && <RegistrationFields />}
      <AuthEmailField email={email} setEmail={setEmail} />
      {(verify || reset) && <AuthCodeField />}
      {(login || register || reset) && <AuthPasswordField login={login} reset={reset} />}
      {login && (
        <a className="gate-forgot" href={carry("/forgot-password")}>
          Quên mật khẩu?
        </a>
      )}
      <AuthSubmitButton route={route} busy={busy} />
    </form>
  );
}

function AuthFooter({
  route,
  email,
  busy,
  carry,
  onResend,
}: {
  route: string;
  email: string;
  busy: boolean;
  carry: (to: string) => string;
  onResend: () => void;
}) {
  const login = route === "/login";
  const register = route === "/register";
  const verify = route === "/verify-otp";
  return (
    <div className="gate-foot">
      {login ? (
        <>
          Chưa có tài khoản? <a href={carry("/register")}>Đăng ký</a>
        </>
      ) : (
        <a href={carry("/login")}>Quay lại đăng nhập</a>
      )}
      {verify && (
        <Button
          type="button"
          className="link-button"
          disabled={busy || !email.trim()}
          onClick={onResend}
        >
          Gửi lại mã
        </Button>
      )}
      {register && <a href={carry("/verify-otp")}>Đã có mã xác minh?</a>}
    </div>
  );
}

function AuthPanel({
  route,
  title,
  subtitle,
  email,
  setEmail,
  busy,
  message,
  error,
  showReset,
  carry,
  onSubmit,
  onResend,
}: {
  route: string;
  title: string;
  subtitle: string;
  email: string;
  setEmail: (email: string) => void;
  busy: boolean;
  message: string;
  error: string;
  showReset: boolean;
  carry: (to: string) => string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onResend: () => void;
}) {
  return (
    <section className="gate-form">
      <h1>{title}</h1>
      <p className="gate-helper">{subtitle}</p>
      {(message || showReset) && (
        <p className="notice" role="status">
          {message || "Mật khẩu đã được cập nhật."}
        </p>
      )}
      {error && (
        <p className="notice is-error" role="alert">
          {error}
        </p>
      )}
      <AuthFields
        route={route}
        email={email}
        setEmail={setEmail}
        busy={busy}
        carry={carry}
        onSubmit={onSubmit}
      />
      <AuthFooter route={route} email={email} busy={busy} carry={carry} onResend={onResend} />
    </section>
  );
}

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
