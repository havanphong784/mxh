import { Fragment, useEffect, useRef, useState } from "react";
import { api } from "../api";
import { firstLink, linkParts } from "./model";
import "./preview.css";

interface Preview {
  url: string;
  title: string;
  description: string | null;
  image: string | null;
  siteName: string;
}
const cache = new Map<string, { promise: Promise<Preview | null>; expires: number }>();
function readPreview(url: string) {
  const cached = cache.get(url);
  if (cached && cached.expires > Date.now()) return cached.promise;
  const promise = api<{ preview: Preview | null }>(`/links/preview?url=${encodeURIComponent(url)}`)
    .then((result) => result.preview)
    .catch(() => null);
  if (cache.size >= 200) cache.delete(cache.keys().next().value as string);
  cache.set(url, { promise, expires: Date.now() + 60_000 });
  return promise;
}

export function LinkedText({ text }: { text: string }) {
  return linkParts(text).map((part) =>
    part.url ? (
      <a key={part.offset} href={part.url} target="_blank" rel="noopener noreferrer">
        {part.text}
      </a>
    ) : (
      <Fragment key={part.offset}>{part.text}</Fragment>
    ),
  );
}

export function LinkPreview({ text }: { text: string }) {
  const url = firstLink(text);
  return url ? <PreviewCard key={url} url={url} /> : null;
}

function PreviewCard({ url }: { url: string }) {
  const element = useRef<HTMLAnchorElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(true);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      timer = setTimeout(() => {
        void readPreview(url).then((value) => {
          if (active) {
            setPreview(value);
            setLoading(false);
          }
        });
      }, 450);
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                observer?.disconnect();
                load();
              }
            },
            { rootMargin: "200px" },
          );
    if (observer && element.current) observer.observe(element.current);
    else load();
    return () => {
      active = false;
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, [url]);
  const host = new URL(url).hostname;
  return (
    <a
      ref={element}
      className="mx-link-preview"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Mở trang web: ${preview?.title ?? host}`}
    >
      {preview?.image && !broken && (
        <img
          src={preview.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
        />
      )}
      <span className="mx-link-preview-info">
        <span className="mx-link-preview-site">{preview?.siteName ?? host}</span>
        <strong>{preview?.title ?? host}</strong>
        {preview?.description && (
          <span className="mx-link-preview-description">{preview.description}</span>
        )}
        {loading && (
          <span className="mx-link-preview-status" role="status">
            Đang tải xem trước…
          </span>
        )}
      </span>
    </a>
  );
}
