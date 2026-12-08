import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";

const origin = process.env.MXH_TEST_URL || "http://localhost:3000";
const shots = process.env.MXH_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const errors = [];
context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
const account = {
  id: "glass-viewer",
  username: "mai_anh",
  displayName: "Mai Anh",
  email: "mai@example.test",
  isEmailVerified: true,
};
const post = {
  id: "glass-post",
  author: { id: "author", username: "tac_gia", displayName: "Nguyễn Thảo" },
  content: "Có những ngày chỉ cần chậm lại một chút. Bạn đang tìm thấy cảm hứng ở đâu hôm nay?",
  createdAt: "2026-12-07T09:00:00Z",
  visibility: "PUBLIC",
  media: [],
  isDeleted: false,
  counters: { likeCount: 12, replyCount: 3, repostCount: 1, quoteCount: 0, bookmarkCount: 0 },
  interactions: { isLiked: false, isBookmarked: false, isReposted: false },
};
await context.route("**/socket.io/**", (route) => route.fulfill({ status: 503 }));
await context.routeWebSocket("**/socket.io/**", (socket) => socket.close());
await context.route("**/api/v1/**", (route) => {
  const path = new URL(route.request().url()).pathname.split("/api/v1")[1];
  if (path === "/auth/refresh") return route.fulfill({ json: { accessToken: "glass-token" } });
  if (path === "/auth/me" || path === "/users/me") return route.fulfill({ json: account });
  if (path.endsWith("unread-count")) return route.fulfill({ json: { count: 0 } });
  if (path.startsWith("/posts"))
    return route.fulfill({ json: { items: [post], nextCursor: null } });
  return route.fulfill({ json: { items: [], nextCursor: null } });
});
const page = await context.newPage();
page.setDefaultTimeout(6000);
const rootValue = (name) => page.locator("html").getAttribute(name);
async function capture(name) {
  if (shots) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${shots}/${name}.png`, animations: "disabled" });
  }
}
async function assertAppearanceAnchor() {
  await page.waitForURL(`${origin}/settings#appearance`);
  await page.waitForFunction(() => {
    const section = document.getElementById("appearance");
    return section && scrollY > 0 && section.getBoundingClientRect().top <= 130;
  });
}
async function assertVideoStill() {
  await page.waitForFunction(() => {
    const video = document.querySelector(".ambient-background video");
    return video?.paused && video.poster.startsWith("blob:") && video.readyState >= 2;
  });
  const pixels = await page.locator(".ambient-background video").evaluate(async (video) => {
    const image = new Image();
    image.src = video.poster;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, 1, 1);
    const poster = [...context.getImageData(0, 0, 1, 1).data];
    context.drawImage(video, 0, 0, 1, 1);
    return { poster, frame: [...context.getImageData(0, 0, 1, 1).data] };
  });
  assert.ok(
    pixels.poster.every((channel, index) => Math.abs(channel - pixels.frame[index]) <= 5),
    `the static background must match the selected video: ${JSON.stringify(pixels)}`,
  );
  assert.equal(await page.locator(".ambient-background video").evaluate((el) => el.currentTime), 0);
}
try {
  await page.goto(origin);
  await page.getByRole("article").first().waitFor();
  assert.equal(await rootValue("data-theme"), "dark", "Page 4 defaults to dark glass");
  assert.equal(
    await page.getByRole("button", { name: "Chọn nền Pearl", exact: true }).count(),
    1,
    "Page 4 background picker is available",
  );
  await page.getByRole("button", { name: "Chọn nền Pearl", exact: true }).click();
  assert.equal(await rootValue("data-background"), "pearl");
  await page.reload();
  await page.getByRole("article").first().waitFor();
  assert.equal(await rootValue("data-background"), "pearl");
  await page.getByRole("button", { name: "Chọn nền Thung lũng", exact: true }).click();
  await capture("feed-desktop");
  for (const width of [320, 390, 960, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      `overflow at ${width}`,
    );
    if (width === 390) {
      assert.equal(
        await page.getByRole("navigation", { name: "Điều hướng trên điện thoại" }).isVisible(),
        true,
      );
      await capture("feed-mobile");
      await page.getByRole("button", { name: "Bạn đang nghĩ gì?" }).click();
      assert.equal(
        await page
          .locator(".social-feed-composer textarea")
          .evaluate((el) => el === document.activeElement),
        true,
        "opening the mobile composer focuses its editor",
      );
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole("link", { name: "Tùy chỉnh nền", exact: true }).click();
  await assertAppearanceAnchor();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  const settings = page.getByRole("region", { name: "Chọn một sắc thái" });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.getByRole("link", { name: "Tùy chỉnh nền", exact: true }).click();
  await assertAppearanceAnchor();
  await page.reload();
  await assertAppearanceAnchor();
  await page.goBack();
  await page.getByRole("article").first().waitFor();
  await page.goForward();
  await assertAppearanceAnchor();
  await settings.getByRole("button", { name: "Chọn nền Ember", exact: true }).click();
  const motion = settings.getByRole("switch", { name: "Chuyển động nền", exact: true });
  if ((await motion.getAttribute("aria-checked")) !== "true") await motion.click();
  await page.locator(".ambient-background video").waitFor();
  await page.waitForFunction(() => {
    const video = document.querySelector(".ambient-background video");
    return video && !video.paused;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => {
    const video = document.querySelector(".ambient-background video");
    return !video || video.paused;
  });
  assert.match(await page.locator(".appearance-card p").textContent(), /Ảnh tĩnh/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await settings.getByRole("switch", { name: "Giảm chuyển động", exact: true }).click();
  await page.waitForFunction(() => {
    const video = document.querySelector(".ambient-background video");
    return !video || video.paused;
  });
  await settings.getByRole("slider", { name: "Độ rõ của bề mặt kính" }).fill("80");
  assert.equal(
    await page.locator("html").evaluate((el) => el.style.getPropertyValue("--glass-opacity")),
    "0.8",
  );
  await capture("appearance-desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await capture("appearance-mobile");
  const input = settings.getByLabel("Chọn ảnh hoặc video làm nền");
  await input.setInputFiles({
    name: "invalid.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("invalid"),
  });
  await settings.getByRole("alert").waitFor();
  assert.equal(await rootValue("data-background"), "ember");
  await input.setInputFiles({
    name: "wallpaper.webp",
    mimeType: "image/webp",
    buffer: await readFile(new URL("../public/backgrounds/pearl.webp", import.meta.url)),
  });
  await settings.getByText("Đã lưu nền trên thiết bị này.", { exact: true }).waitFor();
  assert.equal(await rootValue("data-background"), "custom");
  await page.reload();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  await page.waitForFunction(() =>
    document.querySelector(".ambient-background").style.backgroundImage.includes("blob:"),
  );
  assert.equal(await rootValue("data-background"), "custom", "personal media survives a reload");
  const peer = await context.newPage();
  await peer.goto(origin);
  await peer.getByRole("article").first().waitFor();
  await settings.getByRole("button", { name: "Chọn nền Pearl", exact: true }).click();
  await peer.waitForFunction(() => document.documentElement.dataset.background === "pearl");
  await peer.close();
  await input.setInputFiles({
    name: "wallpaper.mp4",
    mimeType: "video/mp4",
    buffer: await readFile(new URL("../public/backgrounds/ember.mp4", import.meta.url)),
  });
  await settings.getByText("Đã lưu nền trên thiết bị này.", { exact: true }).waitFor();
  await assertVideoStill();
  await page.reload();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  await assertVideoStill();
  await settings.getByRole("switch", { name: "Giảm chuyển động", exact: true }).click();
  await page.waitForFunction(() => !document.querySelector(".ambient-background video")?.paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  await assertVideoStill();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => !document.querySelector(".ambient-background video")?.paused);
  await settings.getByRole("switch", { name: "Chuyển động nền", exact: true }).click();
  await page.reload();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  await assertVideoStill();
  await page.evaluate(() =>
    localStorage.setItem("mxh:appearance", JSON.stringify({ background: "unknown", opacity: 200 })),
  );
  await page.reload();
  await page.getByRole("heading", { name: "Chọn một sắc thái" }).waitFor();
  assert.equal(await rootValue("data-background"), "landscape");
  assert.equal(
    await page.locator("html").evaluate((el) => el.style.getPropertyValue("--glass-opacity")),
    "0.9",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Liquid Glass: picker, persistence, responsive layout, composer focus, video stills/playback, reduced motion, anchor navigation and opacity passed",
  );
} finally {
  await browser.close();
}
