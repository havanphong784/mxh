import "reflect-metadata";
import assert from "node:assert/strict";
import dns from "node:dns";
import { EventEmitter } from "node:events";
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";
import { Readable } from "node:stream";
import { mock, test } from "node:test";
import { fetchPreview, isPublicAddress, parsePreview, webUrl } from "./link-preview.js";
import { LinksService } from "./links.service.js";

test("blocks private, loopback, reserved and mapped addresses and non-web URLs", () => {
  for (const ip of [
    "127.0.0.1",
    "10.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.168.1.1",
    "0.0.0.0",
    "::1",
    "fc00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
    "224.0.0.1",
  ])
    assert.equal(isPublicAddress(ip), false, ip);
  assert.equal(isPublicAddress("1.1.1.1"), true);
  assert.equal(isPublicAddress("2606:4700:4700::1111"), true);
  for (const url of [
    "file:///etc/passwd",
    "ftp://openai.com",
    "http://localhost",
    "http://service.local",
    "http://127.1",
    "http://2130706433",
    "http://0x7f000001",
    "http://[::ffff:127.0.0.1]",
    "https://user:password@openai.com",
    "http://openai.com:8080",
  ])
    assert.throws(() => webUrl(url), Error, url);
});

test("parses Open Graph with decoded entities and relative images, ignoring canonical URLs", () => {
  const preview = parsePreview(
    `<title>Fallback</title>
    <meta content="A &amp; B" property="og:title">
    <meta name="description" content="Fallback description">
    <meta property="og:description" content=" Một  mô tả ">
    <meta property="og:image" content="/cover.jpg">
    <meta property="og:site_name" content="Trang tin">
    <meta property="og:url" content="javascript:alert(1)">`,
    "https://openai.com/news",
  );
  assert.deepEqual(preview, {
    url: "https://openai.com/news",
    title: "A & B",
    description: "Một mô tả",
    image: "https://openai.com/cover.jpg",
    siteName: "Trang tin",
  });
  assert.equal(
    parsePreview(
      '<meta name="twitter:title" content="Tweet"><meta name="twitter:image" content="javascript:alert(1)">',
      "https://openai.com",
    ).image,
    null,
  );
  assert.equal(
    parsePreview('<meta name="twitter:title" content="Tweet">', "https://openai.com").title,
    "Tweet",
  );
  assert.equal(
    parsePreview("<title> Page &amp; title </title>", "https://openai.com").title,
    "Page & title",
  );
  assert.equal(parsePreview("", "https://openai.com").title, "openai.com");
});

test("fetch bounds redirects, response types and sizes; service caches and deduplicates", async () => {
  let count = 0;
  let status = 200;
  let headers: Record<string, string> = { "content-type": "text/html" };
  let body = "<title>Fixture</title>";
  let chunks: Buffer[] | undefined;
  const stub = mock.method(
    https,
    "request",
    (_url: URL, options: https.RequestOptions, respond: (response: Readable) => void) => {
      count++;
      assert.equal(options.agent, false);
      assert.equal(
        (options as https.RequestOptions & { autoSelectFamily: boolean }).autoSelectFamily,
        false,
      );
      const req = new EventEmitter() as EventEmitter & { end(): void; destroy(error: Error): void };
      req.destroy = (error) => {
        req.emit("error", error);
      };
      req.end = () =>
        queueMicrotask(() => {
          const response = Object.assign(Readable.from(chunks ?? [Buffer.from(body)]), {
            statusCode: status,
            headers,
          });
          respond(response);
        });
      return req;
    },
  );
  syncBuiltinESMExports();
  try {
    assert.equal((await fetchPreview("https://openai.com")).title, "Fixture");
    const service = new LinksService();
    const before = count;
    await Promise.all([
      service.preview("https://openai.com"),
      service.preview("https://openai.com"),
    ]);
    await service.preview("https://openai.com");
    assert.equal(count - before, 1);
    status = 302;
    headers = { location: "http://169.254.169.254/latest" };
    await assert.rejects(fetchPreview("https://openai.com"), /Unsupported web URL/);
    headers = { location: "/loop" };
    await assert.rejects(fetchPreview("https://openai.com"), /Too many redirects/);
    status = 200;
    headers = { "content-type": "application/json" };
    await assert.rejects(fetchPreview("https://openai.com"), /Unsupported response/);
    // A large body or Content-Length must not discard metadata already in the head.
    headers = { "content-type": "text/html", "content-length": "2000000" };
    body =
      '<html><head><meta property="og:image" content="/video.jpg"><title>Video</title></head><body>' +
      "x".repeat(2_000_000);
    assert.equal((await fetchPreview("https://openai.com")).image, "https://openai.com/video.jpg");
    headers = { "content-type": "text/html" };
    // Neither a script string nor a comment may end head parsing. Split a UTF-8
    // character and the closing tag across transport chunks as real pages do.
    const document = Buffer.from(
      '<html><head><script>const text = "</head>";</script><!-- </head> --><title>Tiếng Việt</title><meta property="og:image" content="/cover.jpg"></head><body>',
    );
    const vietnamese = document.indexOf(Buffer.from("ế")) + 1;
    const closing = document.indexOf(Buffer.from("</head><body>")) + 4;
    chunks = [
      document.subarray(0, vietnamese),
      document.subarray(vietnamese, closing),
      document.subarray(closing),
      Buffer.alloc(2_000_000),
    ];
    const chunked = await fetchPreview("https://openai.com");
    assert.equal(chunked.title, "Tiếng Việt");
    assert.equal(chunked.image, "https://openai.com/cover.jpg");
    chunks = undefined;
    body = "x".repeat(1_048_577);
    await assert.rejects(fetchPreview("https://openai.com"), /Page head too large/);
    assert.equal(await service.preview("http://127.0.0.1"), null);
    headers = { "content-type": "application/json" };
    assert.equal(await service.preview("https://openai.com/fail"), null);
    const after = count;
    assert.equal(await service.preview("https://openai.com/fail"), null);
    assert.equal(count, after);
  } finally {
    stub.mock.restore();
    syncBuiltinESMExports();
  }
});

test("DNS answers are validated and pinned before a connection can be made", async () => {
  const dnsStub = mock.method(
    dns,
    "lookup",
    (
      _host: string,
      _options: unknown,
      callback: (error: Error | null, addresses: { address: string; family: number }[]) => void,
    ) => {
      callback(null, [
        { address: "1.1.1.1", family: 4 },
        { address: "127.0.0.1", family: 4 },
      ]);
    },
  );
  const requestStub = mock.method(https, "request", (_url: URL, options: https.RequestOptions) => {
    const req = new EventEmitter() as EventEmitter & { end(): void };
    req.end = () => {
      const lookup = options.lookup as (
        host: string,
        options: unknown,
        callback: (error: Error | null, address: string, family: number) => void,
      ) => void;
      lookup("openai.com", {}, (error) => {
        if (error) req.emit("error", error);
      });
    };
    return req;
  });
  syncBuiltinESMExports();
  try {
    await assert.rejects(fetchPreview("https://openai.com"), /Blocked destination/);
  } finally {
    dnsStub.mock.restore();
    requestStub.mock.restore();
    syncBuiltinESMExports();
  }
});
