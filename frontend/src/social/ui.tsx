import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar as SharedAvatar } from "../components/ui/Avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { type IconName, Icon as SharedIcon } from "../icons";
import { EASE_SNAP } from "../lib/motion";
import type { Author, Media, Visibility } from "./model";
import { formatMediaDuration, resolveMediaLayout, splitPostMedia, VISIBILITIES } from "./model";

export function Icon({
  name,
  active = false,
  size = 20,
}: {
  name: IconName;
  active?: boolean;
  size?: number;
}) {
  return <SharedIcon name={name} size={size} active={active} />;
}

export function Avatar({ user }: { user: Author }) {
  return <SharedAvatar user={user} className="social-avatar" initialsCount={1} lazy />;
}

export function VisibilityPicker({
  value,
  onChange,
  disabled,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
  disabled?: boolean;
}) {
  return (
    <label className="social-visibility" htmlFor="social-visibility-select">
      <span className="social-sr">Ai có thể xem?</span>
      <Select value={value} onValueChange={(next) => onChange(next as Visibility)}>
        <SelectTrigger
          id="social-visibility-select"
          className="social-visibility-select"
          disabled={disabled}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(VISIBILITIES).map(([visibility, label]) => (
            <SelectItem key={visibility} value={visibility}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}

export function Message({
  title,
  children,
  action,
  error = false,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  error?: boolean;
}) {
  return (
    <div className={`social-state${error ? " social-state-error" : ""}`}>
      <div role={error ? "alert" : "status"}>
        <strong>{title}</strong>
        {children && <p>{children}</p>}
      </div>
      {action && <div className="social-state-actions">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Đang tải bài viết…" }: { label?: string }) {
  return (
    <p className="social-loading" role="status">
      <span aria-hidden="true" />
      {label}
    </p>
  );
}

function MediaImage({
  src,
  alt,
  width,
  height,
  eager = false,
  className,
}: {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  eager?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className="social-media-fallback"
        role="img"
        aria-label={`Không tải được ${alt.toLowerCase()}`}
      >
        <SharedIcon name="image" size={22} />
        <span>Không tải được ảnh</span>
      </span>
    );
  }
  return (
    <img
      className={className}
      src={src}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      width={width || undefined}
      height={height || undefined}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}

function MediaLightbox({
  items,
  selected,
  onSelect,
  onClose,
}: {
  items: Media[];
  selected: number | null;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const activeThumb = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (selected !== null && !element.open) {
      element.showModal();
      closeButton.current?.focus();
    } else if (selected === null && element.open) {
      element.close();
    }
  }, [selected]);
  useEffect(() => {
    if (selected !== null)
      activeThumb.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [selected]);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const handleBackdrop = (event: MouseEvent) => {
      if (event.target === element) onClose();
    };
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (selected === null) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onSelect((selected + 1) % items.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onSelect((selected - 1 + items.length) % items.length);
      } else if (event.key === "Home") {
        event.preventDefault();
        onSelect(0);
      } else if (event.key === "End") {
        event.preventDefault();
        onSelect(items.length - 1);
      }
    };
    element.addEventListener("click", handleBackdrop);
    element.addEventListener("cancel", handleCancel);
    element.addEventListener("keydown", handleKey);
    return () => {
      element.removeEventListener("click", handleBackdrop);
      element.removeEventListener("cancel", handleCancel);
      element.removeEventListener("keydown", handleKey);
    };
  }, [items.length, onClose, onSelect, selected]);

  const current = selected !== null ? items[selected] : undefined;
  const label = current
    ? `${current.type === "VIDEO" ? "Video" : "Ảnh"} đính kèm ${(selected ?? 0) + 1}`
    : "";
  const [slide, setSlide] = useState({ index: selected ?? 0, dir: 1 });
  let slideDir = slide.dir;
  if (selected !== null && slide.index !== selected) {
    slideDir = selected >= slide.index ? 1 : -1;
    setSlide({ index: selected, dir: slideDir });
  }
  const slideVariants = {
    enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 28 : -28, scale: 0.985 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -28 : 28, scale: 0.985 }),
  };

  return (
    <dialog ref={dialog} className="social-lightbox" aria-label="Trình xem ảnh và video">
      {current && selected !== null && (
        <div className="social-lightbox-shell">
          <div className="social-lightbox-bar">
            <span className="social-lightbox-counter">
              {selected + 1} / {items.length}
            </span>
            <div className="social-lightbox-bar-actions">
              <a
                className="social-lightbox-btn"
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mở tệp gốc trong thẻ mới"
                title="Mở tệp gốc"
              >
                <SharedIcon name="external" size={18} />
                <span>Mở gốc</span>
              </a>
              <button
                ref={closeButton}
                type="button"
                className="social-lightbox-btn social-lightbox-close"
                aria-label="Đóng trình xem media"
                title="Đóng (Esc)"
                onClick={onClose}
              >
                <SharedIcon name="close" size={20} />
              </button>
            </div>
          </div>

          <div className="social-lightbox-stage">
            {items.length > 1 && (
              <button
                type="button"
                className="social-lightbox-nav"
                data-dir="prev"
                aria-label="Xem mục trước"
                onClick={() => onSelect((selected - 1 + items.length) % items.length)}
              >
                <SharedIcon name="chevronLeft" size={22} />
              </button>
            )}
            <div className="social-lightbox-frame">
              <AnimatePresence mode="wait" initial={false} custom={slideDir}>
                <m.div
                  key={current.id}
                  className="social-lightbox-slide"
                  custom={slideDir}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.2, ease: EASE_SNAP }}
                >
                  {current.type === "VIDEO" ? (
                    // biome-ignore lint/a11y/useMediaCaption: User-uploaded video has no supplied caption track; controls and an accessible label remain available.
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={label}
                      src={current.url}
                    />
                  ) : (
                    <MediaImage
                      src={current.url}
                      alt={label}
                      width={current.width}
                      height={current.height}
                      eager
                    />
                  )}
                </m.div>
              </AnimatePresence>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                className="social-lightbox-nav"
                data-dir="next"
                aria-label="Xem mục tiếp theo"
                onClick={() => onSelect((selected + 1) % items.length)}
              >
                <SharedIcon name="chevron" size={22} />
              </button>
            )}
          </div>

          {items.length > 1 && (
            <div className="social-lightbox-strip" role="tablist" aria-label="Danh sách media">
              {items.map((item, index) => {
                const isActive = index === selected;
                const thumbLabel = `${item.type === "VIDEO" ? "Video" : "Ảnh"} ${index + 1}`;
                return (
                  <button
                    key={item.id}
                    ref={isActive ? activeThumb : undefined}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={thumbLabel}
                    className="social-lightbox-thumb"
                    onClick={() => onSelect(index)}
                  >
                    {item.type === "VIDEO" ? (
                      <>
                        <video
                          preload="metadata"
                          muted
                          playsInline
                          tabIndex={-1}
                          aria-hidden="true"
                          src={item.url}
                        />
                        <span className="social-lightbox-thumb-play" aria-hidden="true">
                          <SharedIcon name="play" size={14} />
                        </span>
                      </>
                    ) : (
                      <img src={item.url} alt="" loading="lazy" decoding="async" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

export function MediaView({
  media,
  priority = false,
  compact = false,
}: {
  media: Media[];
  priority?: boolean;
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeLightbox = useCallback(() => {
    setSelected(null);
    opener.current?.focus();
  }, []);

  if (!media.length) return null;
  const { visual, audio } = splitPostMedia(media);
  const { layout, visibleCount, hiddenCount } = resolveMediaLayout(visual, compact);
  const visible = visual.slice(0, visibleCount);

  return (
    <div className="social-media" data-multiple={visual.length > 1} data-compact={compact}>
      {visible.length === 1 && visible[0].type === "VIDEO" ? (
        <div className="social-media-single" data-kind="video">
          {/* biome-ignore lint/a11y/useMediaCaption: User-uploaded video has no supplied caption track; controls and an accessible label remain available. */}
          <video
            controls
            playsInline
            preload="metadata"
            aria-label="Video đính kèm 1"
            src={visible[0].url}
          />
        </div>
      ) : (
        visible.length > 0 && (
          <div
            className={visible.length === 1 ? "social-media-single" : "social-media-grid"}
            data-layout={layout}
            data-count={visible.length}
            data-compact={compact}
          >
            {visible.map((item, index) => {
              const isVideo = item.type === "VIDEO";
              const isOverflow = hiddenCount > 0 && index === visible.length - 1;
              const duration = isVideo ? formatMediaDuration(item.duration) : null;
              const baseLabel = `${isVideo ? "Video" : "Ảnh"} đính kèm ${index + 1}`;
              const buttonLabel = isOverflow
                ? `Xem ${baseLabel.toLowerCase()} và ${hiddenCount} tệp khác`
                : isVideo
                  ? `Phát ${baseLabel.toLowerCase()}${duration ? ` (${duration})` : ""}`
                  : `Xem ${baseLabel.toLowerCase()}`;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    visible.length === 1
                      ? "social-media-cell social-media-single-btn"
                      : "social-media-cell"
                  }
                  data-index={index}
                  data-kind={isVideo ? "video" : "image"}
                  data-overflow={isOverflow || undefined}
                  aria-label={buttonLabel}
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setSelected(index);
                  }}
                >
                  {isVideo ? (
                    <>
                      <video
                        preload="metadata"
                        muted
                        playsInline
                        tabIndex={-1}
                        aria-hidden="true"
                        src={item.url}
                      />
                      <span className="social-media-play" aria-hidden="true">
                        <SharedIcon name="play" size={22} />
                      </span>
                      {duration && <span className="social-media-duration">{duration}</span>}
                    </>
                  ) : (
                    <MediaImage
                      src={item.url}
                      alt={baseLabel}
                      width={item.width}
                      height={item.height}
                      eager={priority && index === 0}
                    />
                  )}
                  {isOverflow && (
                    <span className="social-media-more" aria-hidden="true">
                      +{hiddenCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )
      )}

      {audio.length > 0 && (
        <div className="social-audio-list">
          {audio.map((item, index) => {
            const label = `Âm thanh đính kèm ${index + 1}`;
            const duration = formatMediaDuration(item.duration);
            return (
              <div className="social-audio-item" key={item.id}>
                <div className="social-audio-head">
                  <span className="social-audio-icon" aria-hidden="true">
                    <SharedIcon name="audio" size={16} />
                  </span>
                  <span className="social-audio-title">{label}</span>
                  {duration && <span className="social-audio-duration">{duration}</span>}
                </div>
                {/* biome-ignore lint/a11y/useMediaCaption: User-uploaded audio has no supplied caption track; the player retains its accessible label. */}
                <audio controls preload="none" aria-label={label} src={item.url} />
              </div>
            );
          })}
        </div>
      )}

      {visual.length > 0 && (
        <MediaLightbox
          items={visual}
          selected={selected}
          onSelect={setSelected}
          onClose={closeLightbox}
        />
      )}
    </div>
  );
}
