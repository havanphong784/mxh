import assert from "node:assert/strict";

export async function checkLinks(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const user = { id: "link-user", username: "mai", displayName: "Mai", isEmailVerified: true };
  const peer = { id: "link-peer", username: "linh", displayName: "Linh" };
  const link = "https://openai.com/news";
  const metadata = {
    url: link,
    title: "Tin tức công nghệ",
    description: "Mô tả trang web được chia sẻ.",
    image: "https://cdn.openai.com/preview.png",
    siteName: "OpenAI",
  };
  const post = {
    id: "link-post",
    content: `Đọc bài này ${link}`,
    author: user,
    media: [],
    createdAt: "2026-12-17T00:00:00Z",
    editedAt: null,
    isDeleted: false,
    visibility: "PUBLIC",
    parentId: null,
    rootId: null,
    repostOfId: null,
    quotedPostId: null,
    counters: { likeCount: 0, replyCount: 0, repostCount: 0, quoteCount: 0, bookmarkCount: 0 },
    interactions: { isLiked: false, isReposted: false, isBookmarked: false },
  };
  const message = {
    id: "link-message",
    conversationId: "link-thread",
    senderId: peer.id,
    body: `Xem ${link}`,
    type: "TEXT",
    media: [],
    createdAt: post.createdAt,
    deletedAt: null,
  };
  const messages = [
    message,
    { ...message, id: "deleted-message", body: "https://deleted.com", deletedAt: post.createdAt },
  ];
  const conversation = {
    id: "link-thread",
    participant: peer,
    lastMessage: message,
    unreadCount: 0,
    updatedAt: post.createdAt,
  };
  let sent;
  let published;
  let metadataRequests = 0;
  let releaseSlow;
  const slow = new Promise((resolve) => {
    releaseSlow = resolve;
  });
  await page.routeWebSocket("**/socket.io/**", (socket) => socket.close());
  await page.route("**/socket.io/**", (route) => route.fulfill({ status: 503 }));
  await page.route("https://cdn.openai.com/**", (route) =>
    route.fulfill({
      contentType: "image/png",
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        "base64",
      ),
    }),
  );
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.split("/api/v1")[1];
    if (path === "/auth/refresh")
      return route.fulfill({ json: { accessToken: "fixture-link-token" } });
    if (path === "/auth/me") return route.fulfill({ json: user });
    if (path.includes("unread-count")) return route.fulfill({ json: { count: 0 } });
    if (path === "/links/preview") {
      metadataRequests++;
      const target = url.searchParams.get("url");
      assert.notEqual(target, "https://deleted.com/");
      if (target === "https://slow.com/") await slow;
      return route.fulfill({ json: { preview: target === link ? metadata : null } });
    }
    if (path === "/posts" && request.method() === "POST") {
      published = request.postDataJSON();
      return route.fulfill({ json: { ...post, ...published } });
    }
    if (path === "/posts/link-post") return route.fulfill({ json: post });
    if (path.startsWith("/posts"))
      return route.fulfill({ json: { items: [post], nextCursor: null } });
    if (path.endsWith("/read")) return route.fulfill({ json: { success: true, unreadCount: 0 } });
    if (path.endsWith("/messages") && request.method() === "POST") {
      sent = request.postDataJSON();
      const next = { ...message, ...sent, senderId: user.id, id: "sent-link" };
      messages.push(next);
      return route.fulfill({ json: next });
    }
    if (path.endsWith("/messages"))
      return route.fulfill({ json: { data: messages, hasMore: false, nextCursor: null } });
    if (path === "/conversations/link-thread") return route.fulfill({ json: conversation });
    if (path === "/conversations")
      return route.fulfill({ json: { data: [conversation], hasMore: false, nextCursor: null } });
    if (path.startsWith("/users")) return route.fulfill({ json: { items: [], nextCursor: null } });
    return route.fulfill({ status: 404, json: { message: "Fixture not found" } });
  });
  try {
    await page.goto(baseUrl);
    const card = page.locator(".social-post .mx-link-preview").first();
    await card.getByText(metadata.title, { exact: true }).waitFor();
    assert.equal(await card.getAttribute("href"), link);
    assert.equal(await card.getAttribute("rel"), "noopener noreferrer");
    assert.equal(await page.locator(".social-post-copy a").first().getAttribute("href"), link);
    assert.equal(await card.locator("img").getAttribute("referrerpolicy"), "no-referrer");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await page.goto(`${baseUrl}/compose`);
    const draft = page.locator(".social-composer textarea");
    await draft.fill(`Chia sẻ ${link}`);
    const composeCard = page.locator(".social-composer .mx-link-preview");
    await composeCard.scrollIntoViewIfNeeded();
    await composeCard.getByText(metadata.title, { exact: true }).waitFor();
    await draft.fill("https://slow.com");
    await page.waitForRequest((request) =>
      request.url().includes(encodeURIComponent("https://slow.com/")),
    );
    await draft.fill("Không còn liên kết");
    assert.equal(await composeCard.count(), 0);
    releaseSlow();
    await draft.fill("https://missing.com");
    await composeCard.scrollIntoViewIfNeeded();
    await page.waitForResponse((response) =>
      response.url().includes(encodeURIComponent("https://missing.com/")),
    );
    await composeCard.getByText("missing.com", { exact: true }).first().waitFor();
    await draft.fill(`Chia sẻ ${link}`);
    await page.locator('.social-composer button[type="submit"]').click();
    await page.getByRole("link", { name: /Xem bài vừa đăng/ }).waitFor();
    assert.equal(published.content, `Chia sẻ ${link}`);
    await page.goto(`${baseUrl}/messages/link-thread`);
    const bubble = page.locator(".mx-inbox-bubbles li").first();
    await bubble.locator(".mx-link-preview").getByText(metadata.title, { exact: true }).waitFor();
    assert.equal(await bubble.locator("p a").getAttribute("href"), link);
    const input = page.getByPlaceholder("Viết tin nhắn…");
    await input.fill(`Gửi link ${link}`);
    const messageDraftCard = page.locator(".mx-inbox-reply > .mx-link-preview");
    await messageDraftCard.scrollIntoViewIfNeeded();
    await messageDraftCard.getByText(metadata.title, { exact: true }).waitFor();
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await page
      .locator(".mx-inbox-bubbles .is-mine .mx-link-preview")
      .getByText(metadata.title, { exact: true })
      .waitFor();
    await page.waitForFunction(() => {
      const log = document.querySelector(".mx-inbox-log");
      return log && log.scrollHeight - log.scrollTop - log.clientHeight < 3;
    });
    assert.equal(sent.body, `Gửi link ${link}`);
    assert.equal(await messageDraftCard.count(), 0);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await page.screenshot({ path: "/tmp/mxh-link-preview-mobile.png" });
    assert.ok(metadataRequests >= 3);
    console.log("Links: feed, composer, stale responses, fallback, send and mobile layout passed");
  } finally {
    releaseSlow();
    await context.close();
  }
}
