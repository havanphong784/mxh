export interface TextPart {
  text: string;
  offset: number;
  url?: string;
}

export function linkParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  const pattern = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    let value = match[0].replace(/[.,!?;:…。，！？；：]+$/u, "");
    // Preserve balanced parentheses in Wikipedia-style paths.
    while (
      value.endsWith(")") &&
      (value.match(/\)/g)?.length ?? 0) > (value.match(/\(/g)?.length ?? 0)
    )
      value = value.slice(0, -1);
    value = value.replace(/[\]}]+$/, "");
    try {
      const url = new URL(/^www\./i.test(value) ? `https://${value}` : value);
      if (!url.hostname.includes(".") || url.username || url.password) continue;
      const index = match.index;
      if (index > cursor) parts.push({ text: text.slice(cursor, index), offset: cursor });
      parts.push({ text: value, url: url.href, offset: index });
      cursor = index + value.length;
    } catch {
      /* Keep malformed URLs as ordinary text. */
    }
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), offset: cursor });
  return parts;
}

export function firstLink(text: string): string | undefined {
  return linkParts(text).find((part) => part.url)?.url;
}
