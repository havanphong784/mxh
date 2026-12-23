import { lookup } from "node:dns";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { StringDecoder } from "node:string_decoder";
import ipaddr from "ipaddr.js";
import { type DefaultTreeAdapterMap, parse } from "parse5";
import { SAXParser } from "parse5-sax-parser";

export interface LinkPreview {
  url: string;
  title: string;
  description: string | null;
  image: string | null;
  siteName: string;
}

export function isPublicAddress(address: string): boolean {
  try {
    const parsed = ipaddr.process(address);
    return parsed.range() === "unicast";
  } catch {
    return false;
  }
}

export function webUrl(value: string, base?: string): URL {
  if (value.length > 2048) throw new Error("URL too long");
  const url = new URL(value, base);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    (url.port && url.port !== "80" && url.port !== "443") ||
    (!host.includes(".") && !host.includes(":")) ||
    /(?:^|\.)(?:localhost|local|internal|test|invalid|example|onion)\.?$/i.test(host) ||
    (ipaddr.isValid(host) && !isPublicAddress(host))
  )
    throw new Error("Unsupported web URL");
  url.hash = "";
  return url;
}

const clean = (text: string | undefined, limit: number) =>
  (text ?? "").replace(/\s+/g, " ").trim().slice(0, limit);

export function parsePreview(html: string, pageUrl: string): LinkPreview {
  const metadata = new Map<string, string>();
  let title = "";
  type HtmlNode = DefaultTreeAdapterMap["node"];
  const text = (node: HtmlNode): string => {
    if ("value" in node) return node.value;
    return "childNodes" in node ? node.childNodes.map(text).join("") : "";
  };
  const visit = (node: HtmlNode) => {
    if ("tagName" in node) {
      if (node.tagName === "meta") {
        const attributes = new Map(node.attrs.map(({ name, value }) => [name, value]));
        const name = (attributes.get("property") || attributes.get("name"))?.toLowerCase();
        if (name && !metadata.has(name)) metadata.set(name, attributes.get("content") ?? "");
      }
      if (node.tagName === "title" && !title) title = text(node);
    }
    if ("childNodes" in node) node.childNodes.forEach(visit);
  };
  visit(parse(html));
  const content = (name: string) => metadata.get(name);
  const url = webUrl(pageUrl);
  let image: string | null = null;
  const rawImage = content("og:image") || content("twitter:image");
  if (rawImage) {
    try {
      image = webUrl(rawImage, pageUrl).href;
    } catch {
      /* Ignore unsafe metadata. */
    }
  }
  return {
    url: url.href,
    title: clean(content("og:title") || content("twitter:title") || title, 300) || url.hostname,
    description:
      clean(
        content("og:description") || content("twitter:description") || content("description"),
        500,
      ) || null,
    image,
    siteName: clean(content("og:site_name"), 100) || url.hostname,
  };
}

// Pin the connection to the validated DNS answer. The original hostname remains
// in the Host header and TLS SNI; a second DNS lookup cannot rebind to a LAN IP.
export async function fetchPreview(value: string): Promise<LinkPreview> {
  const signal = AbortSignal.timeout(6000);
  let url = webUrl(value);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const result = await new Promise<{ location?: string; html?: string }>((resolve, reject) => {
      const request = (url.protocol === "https:" ? httpsRequest : httpRequest)(
        url,
        {
          signal,
          agent: false,
          // Node supports this socket option; older @types/node omits it on HTTP options.
          ...{ autoSelectFamily: false },
          headers: {
            "User-Agent": "MXH-LinkPreview/1.0",
            Accept: "text/html, application/xhtml+xml",
            "Accept-Encoding": "identity",
          },
          lookup(hostname, _options, callback) {
            lookup(hostname, { all: true, verbatim: true }, (error, addresses) => {
              if (error) return callback(error, "", 4);
              if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address)))
                return callback(new Error("Blocked destination"), "", 4);
              callback(null, addresses[0].address, addresses[0].family);
            });
          },
        },
        (response) => {
          const status = response.statusCode ?? 0;
          if ([301, 302, 303, 307, 308].includes(status)) {
            const location = response.headers.location;
            response.destroy();
            if (!location) reject(new Error("Missing redirect"));
            else resolve({ location });
            return;
          }
          if (
            status < 200 ||
            status >= 300 ||
            !/^(?:text\/html|application\/xhtml\+xml)(?:;|$)/i.test(
              response.headers["content-type"] ?? "",
            ) ||
            ![undefined, "identity"].includes(response.headers["content-encoding"])
          ) {
            response.destroy();
            reject(new Error("Unsupported response"));
            return;
          }
          const limit = 1_048_576;
          const decoder = new StringDecoder("utf8");
          const parser = new SAXParser({ sourceCodeLocationInfo: true });
          let html = "";
          let size = 0;
          let complete = false;
          // Read the head, not a potentially enormous page body. SAX distinguishes
          // real end tags from text inside scripts/comments and handles split chunks.
          parser.on("endTag", (token) => {
            if (token.tagName !== "head" || complete) return;
            complete = true;
            parser.stop();
            resolve({ html: html.slice(0, token.sourceCodeLocation?.endOffset) });
            response.destroy();
          });
          parser.on("error", (error: Error) => request.destroy(error));
          response.on("data", (chunk: Buffer) => {
            if (complete) return;
            const remaining = limit - size;
            size += chunk.length;
            const text = decoder.write(chunk.subarray(0, Math.max(0, remaining)));
            html += text;
            parser.write(text);
            if (!complete && size > limit) request.destroy(new Error("Page head too large"));
          });
          response.on("error", reject);
          response.once("close", () => parser.destroy());
          response.on("end", () => {
            if (complete) return;
            html += decoder.end();
            parser.end();
            if (!complete) resolve({ html });
          });
        },
      );
      request.on("error", reject);
      request.end();
    });
    if (result.location) url = webUrl(result.location, url.href);
    else return parsePreview(result.html ?? "", url.href);
  }
  throw new Error("Too many redirects");
}
