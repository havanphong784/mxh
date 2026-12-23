import assert from "node:assert/strict";
import test from "node:test";
import { sessionClient } from "../src/shared/api/client.ts";
import { useAuthStore } from "../src/shared/stores/auth.store.ts";
import { useInboxStore } from "../src/shared/stores/inbox.store.ts";

test("auth store tracks startup, session, login, and logout state transitions", () => {
  const auth = useAuthStore.getState();
  auth.setSession("error", null);
  assert.deepEqual(
    (({ phase, user, startup }) => ({ phase, user, startup }))(useAuthStore.getState()),
    { phase: "error", user: null, startup: 0 },
  );

  useAuthStore.getState().retryStartup();
  assert.deepEqual(
    (({ phase, user, startup }) => ({ phase, user, startup }))(useAuthStore.getState()),
    { phase: "loading", user: null, startup: 1 },
  );
  useAuthStore.getState().bumpStartup();
  assert.equal(useAuthStore.getState().startup, 2);

  const user = { id: "u1", username: "linh", displayName: "Linh" };
  useAuthStore.getState().setLogoutError("Không thể đăng xuất");
  useAuthStore.getState().setEnding(true);
  useAuthStore.getState().login({ message: "OK", accessToken: "access-1", user });
  assert.equal(sessionClient.getToken(), "access-1");
  assert.deepEqual(
    (({ phase, user, ending, logoutError }) => ({ phase, user, ending, logoutError }))(
      useAuthStore.getState(),
    ),
    { phase: "ready", user, ending: true, logoutError: "" },
  );

  useAuthStore.getState().setUser({ ...user, displayName: "Linh N." });
  assert.equal(useAuthStore.getState().user?.displayName, "Linh N.");
  useAuthStore.getState().setUser(null);
  assert.equal(useAuthStore.getState().phase, "ready");
  assert.equal(sessionClient.getToken(), null);
  assert.equal(useAuthStore.getState().user, null);
  useAuthStore.getState().setEnding(false);
  useAuthStore.getState().setLogoutError("");
});

test("inbox counts update independently, preserve identity on no-op, and reset", () => {
  const store = useInboxStore.getState();
  store.reset();
  const initialCounts = useInboxStore.getState().counts;
  assert.deepEqual(initialCounts, { mail: 0, bell: 0 });

  useInboxStore.getState().setCount("mail", 4);
  const afterMail = useInboxStore.getState().counts;
  assert.deepEqual(afterMail, { mail: 4, bell: 0 });
  useInboxStore.getState().setCount("bell", 7);
  assert.deepEqual(useInboxStore.getState().counts, { mail: 4, bell: 7 });
  const beforeNoop = useInboxStore.getState();
  useInboxStore.getState().setCount("mail", 4);
  assert.equal(useInboxStore.getState(), beforeNoop);
  useInboxStore.getState().reset();
  assert.deepEqual(useInboxStore.getState().counts, { mail: 0, bell: 0 });
});

test("theme store toggles and synchronizes a stored preference", async () => {
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const entries = new Map<string, string>([["mxh:theme", "dark"]]);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
    },
  });
  const { useThemeStore } = await import("../src/shared/stores/theme.store.ts");
  const theme = useThemeStore.getState();
  assert.deepEqual((({ theme, preference }) => ({ theme, preference }))(useThemeStore.getState()), {
    theme: "dark",
    preference: "dark",
  });
  theme.setTheme("dark");
  assert.deepEqual((({ theme, preference }) => ({ theme, preference }))(useThemeStore.getState()), {
    theme: "dark",
    preference: "dark",
  });
  useThemeStore.getState().toggleTheme();
  assert.equal(useThemeStore.getState().theme, "light");
  assert.equal(useThemeStore.getState().preference, "light");
  assert.equal(entries.get("mxh:theme"), "light");
  entries.set("mxh:theme", "dark");
  useThemeStore.getState().syncFromStorage();
  assert.deepEqual((({ theme, preference }) => ({ theme, preference }))(useThemeStore.getState()), {
    theme: "dark",
    preference: "dark",
  });
  if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
  else Reflect.deleteProperty(globalThis, "localStorage");
});
