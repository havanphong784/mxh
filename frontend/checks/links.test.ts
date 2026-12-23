import assert from "node:assert/strict";
import test from "node:test";
import { firstLink, linkParts } from "../src/features/links/model.ts";

test("recognizes HTTP, HTTPS and www links while preserving text and punctuation", () => {
  const text = "Xem https://vi.wikipedia.org/wiki/React_(JavaScript). Và www.openai.com!";
  const parts = linkParts(text);
  assert.equal(parts.map((part) => part.text).join(""), text);
  assert.deepEqual(
    parts.filter((part) => part.url).map((part) => part.url),
    ["https://vi.wikipedia.org/wiki/React_(JavaScript)", "https://www.openai.com/"],
  );
  assert.equal(firstLink("(https://openai.com),"), "https://openai.com/");
});

test("preview follows the first current link; invalid and unsafe links remain text", () => {
  assert.equal(firstLink("không có link"), undefined);
  assert.equal(
    firstLink("javascript:alert(1) ftp://openai.com https://user:pass@openai.com"),
    undefined,
  );
  assert.equal(firstLink("https://one.com https://two.com"), "https://one.com/");
  assert.equal(firstLink("https://two.com"), "https://two.com/");
  assert.equal(firstLink("www."), undefined);
  assert.equal(firstLink("HTTPS://OPENAI.COM/test?q=1&b=2"), "https://openai.com/test?q=1&b=2");
});
