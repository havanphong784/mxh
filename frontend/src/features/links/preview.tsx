import { useQuery } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState } from "react";
import { api } from "@/shared/api/client";
import { firstLink, linkParts } from "./model";
import "./preview.css";

interface Preview {
  url: string;
  title: string;
  description: string | null;
  image: string | null;
  siteName: string;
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
  const [enabled, setEnabled] = useState(false);
  const [broken, setBroken] = useState(false);

  // The observer callback owns this timer; cleanup disconnects the observer and clears its captured timer ID.
  // react-doctor-disable-next-line effect-needs-cleanup -- The returned cleanup releases both effect-owned resources.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      timer = setTimeout(() => setEnabled(true), 450);
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                observer?.disconnect();
                schedule();
              }
            },
            { rootMargin: "200px" },
          );
    if (observer && element.current) observer.observe(element.current);
    else schedule();
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const { data: preview = null, isPending } = useQuery({
    queryKey: ["link-preview", url],
    queryFn: ({ signal }) =>
      api<{ preview: Preview | null }>(`/links/preview?url=${encodeURIComponent(url)}`, {
        auth: false,
        signal,
      })
        .then((result) => result.preview)
        .catch(() => null),
    enabled,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    retry: false,
  });

  const loading = !enabled || isPending;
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
