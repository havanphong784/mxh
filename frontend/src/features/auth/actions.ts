import type { AuthResult } from "@/shared/api/session";

type AuthPost = <T>(suffix: string, body: object) => Promise<T>;

export async function completeAuthAction({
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

export function carryPath(to: string, address: string, next: string) {
  return `${to}?${new URLSearchParams({ email: address.trim(), next })}`;
}
