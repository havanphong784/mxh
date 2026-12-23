import type { FormEvent } from "react";
import { Icon } from "@/shared/ui/brand";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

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

export function AuthPanel({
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
