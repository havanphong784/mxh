import type { FormEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Icon } from "../icons";
import "./search.css";

export function searchPostsHref(q: string, mediaOnly = false, base = "/search") {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (mediaOnly) params.set("mediaOnly", "true");
  return params.size ? `${base}?${params}` : base;
}

export function searchPeopleHref(q: string) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  return params.size ? `/people?${params}` : "/people";
}

function searchLengthError(value: string, targetLabel: string): string | null {
  const length = Array.from(value.trim()).length;
  return length < 2 || length > 100 ? `Nhập từ 2 đến 100 ký tự để ${targetLabel}.` : null;
}

export function SearchHeader({
  title,
  description,
  headingId,
}: {
  title: string;
  description: string;
  headingId: string;
}) {
  return (
    <header className="mx-search-header">
      <h1 id={headingId}>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function SearchPanel({
  mode,
  query,
  mediaOnly = false,
}: {
  mode: "posts" | "people" | "explore";
  query: string;
  mediaOnly?: boolean;
}) {
  const [input, setInput] = useState(query);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const submitLink = useRef<HTMLAnchorElement>(null);
  const clearLink = useRef<HTMLAnchorElement>(null);

  const isPeople = mode === "people";
  const isExplore = mode === "explore";
  const targetLabel = isPeople ? "tìm tài khoản" : "tìm bài viết";
  const action = isPeople ? "/people" : "/search";
  const inputId = isPeople ? "mx-search-people-input" : "mx-search-posts-input";
  const errorId = `${inputId}-error`;
  const placeholder = isPeople
    ? "Tìm theo tên hiển thị hoặc @username…"
    : isExplore
      ? "Tìm bài viết trong cộng đồng…"
      : "Tìm theo nội dung bài viết…";

  const nextHref = isPeople
    ? searchPeopleHref(input)
    : searchPostsHref(input, !isExplore && mediaOnly, "/search");
  const resetHref = isPeople ? "/people" : isExplore ? "/explore" : "/search";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = input.trim();
    if (!trimmed && isPeople) {
      event.preventDefault();
      setError("");
      if (query) clearLink.current?.click();
      return;
    }
    const problem = searchLengthError(input, targetLabel);
    if (problem) {
      event.preventDefault();
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    setError("");
    if (submitLink.current) {
      event.preventDefault();
      if (trimmed !== query || isExplore) submitLink.current.click();
    }
  }

  function handleClear() {
    setInput("");
    setError("");
    if (query) clearLink.current?.click();
    else inputRef.current?.focus();
  }

  const effectiveQuery = query.trim();

  return (
    <section className="mx-search-card" aria-label={isPeople ? "Tìm tài khoản" : "Tìm bài viết"}>
      {/* biome-ignore lint/a11y/useSemanticElements: Native form provides submit semantics and the search landmark. */}
      <form className="mx-search-form" action={action} role="search" onSubmit={handleSubmit}>
        <div className={error ? "mx-search-well is-invalid" : "mx-search-well"}>
          <Icon name="search" size={18} className="mx-search-well-icon" />
          <label className="sr-only" htmlFor={inputId}>
            {isPeople ? "Tìm tài khoản" : "Từ khóa tìm bài viết"}
          </label>
          <Input
            ref={inputRef}
            id={inputId}
            name="q"
            type="search"
            autoComplete="off"
            placeholder={placeholder}
            value={input}
            maxLength={100}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setInput(event.currentTarget.value);
              if (error) setError("");
            }}
          />
          {input && (
            <button
              type="button"
              className="mx-search-clear-btn"
              onClick={handleClear}
              aria-label="Xóa từ khóa"
              title="Xóa từ khóa"
            >
              <Icon name="close" size={15} />
            </button>
          )}
        </div>
        {!isPeople && !isExplore && mediaOnly && (
          <input type="hidden" name="mediaOnly" value="true" />
        )}
        <Button type="submit" className="button button-primary mx-search-submit">
          <span>Tìm</span>
        </Button>
        <a hidden ref={submitLink} href={nextHref}>
          Mở kết quả
        </a>
        <a hidden ref={clearLink} href={resetHref}>
          Xóa tìm kiếm
        </a>
      </form>

      {error && (
        <p id={errorId} className="mx-search-error" role="alert">
          {error}
        </p>
      )}

      <div className="mx-search-toolbar">
        {isExplore ? (
          <nav className="mx-search-tabs" aria-label="Lọc bài viết khám phá">
            <a
              href={searchPostsHref("", false, "/explore")}
              aria-current={!mediaOnly ? "page" : undefined}
            >
              Tất cả
            </a>
            <a
              href={searchPostsHref("", true, "/explore")}
              aria-current={mediaOnly ? "page" : undefined}
            >
              <Icon name="image" size={15} />
              <span>Có tệp đính kèm</span>
            </a>
          </nav>
        ) : (
          <nav className="mx-search-tabs" aria-label="Loại tìm kiếm">
            <a
              href={searchPostsHref(effectiveQuery, false, "/search")}
              aria-current={mode === "posts" ? "page" : undefined}
            >
              <Icon name="post" size={15} active={mode === "posts"} />
              <span>Bài viết</span>
            </a>
            <a
              href={searchPeopleHref(effectiveQuery)}
              aria-current={mode === "people" ? "page" : undefined}
            >
              <Icon name="person" size={15} active={mode === "people"} />
              <span>Tài khoản</span>
            </a>
          </nav>
        )}

        <div className="mx-search-extras">
          {mode === "posts" && (
            <a
              className={mediaOnly ? "mx-search-chip is-active" : "mx-search-chip"}
              href={searchPostsHref(effectiveQuery, !mediaOnly, "/search")}
              aria-current={mediaOnly ? "true" : undefined}
            >
              <Icon name="image" size={15} />
              <span>Có tệp đính kèm</span>
            </a>
          )}
          {isExplore && (
            <a className="mx-search-chip" href="/people">
              <Icon name="person" size={15} />
              <span>Tìm tài khoản</span>
            </a>
          )}
          {effectiveQuery && (
            <a className="mx-search-reset" href={resetHref}>
              <Icon name="close" size={14} />
              <span>Xóa tìm kiếm</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function SearchResultsHeading({
  title,
  description,
  countLabel,
}: {
  title: string;
  description?: string;
  countLabel?: string;
}) {
  return (
    <div className="mx-search-results-head">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {countLabel && <span className="mx-search-results-meta">{countLabel}</span>}
    </div>
  );
}

export function SearchStateCard({
  icon,
  title,
  description,
  error,
  actions,
}: {
  icon: string;
  title: string;
  description?: string;
  error?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className="mx-search-state-card">
      <span
        className={error ? "mx-search-state-icon is-error" : "mx-search-state-icon"}
        aria-hidden="true"
      >
        <Icon name={icon} size={24} />
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actions && <div className="mx-search-state-actions">{actions}</div>}
    </div>
  );
}
