import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";
import { SPRING_TACTILE } from "@/shared/lib/motion";
import { Button } from "@/shared/ui/button";
import type { MediaKind } from "./model";
import { resolveMediaLayout } from "./model";
import { Icon } from "./ui";

export type Attachment = { id: number; file: File; kind: MediaKind };
type MediaSize = { width: number; height: number };

function VisualAttachmentTile({
  item,
  visualIndex,
  visualCount,
  disabled,
  onDimensions,
  onMove,
  remove,
}: {
  item: Attachment;
  visualIndex: number;
  visualCount: number;
  disabled: boolean;
  onDimensions: (id: number, size: MediaSize) => void;
  onMove: (direction: -1 | 1) => void;
  remove: () => void;
}) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(item.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [item.file]);

  return (
    <m.li
      layout="position"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={SPRING_TACTILE}
      className="social-media-cell social-compose-tile"
      data-kind={item.kind}
      data-index={visualIndex}
    >
      {preview &&
        (item.kind === "video" ? (
          <>
            <video
              src={preview}
              preload="metadata"
              muted
              playsInline
              tabIndex={-1}
              aria-hidden="true"
              onLoadedMetadata={(event) => {
                const { videoWidth, videoHeight } = event.currentTarget;
                if (videoWidth > 0 && videoHeight > 0)
                  onDimensions(item.id, { width: videoWidth, height: videoHeight });
              }}
            />
            <span className="social-media-play social-compose-play" aria-hidden="true">
              <Icon name="play" />
            </span>
          </>
        ) : (
          <img
            src={preview}
            alt={item.file.name}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0)
                onDimensions(item.id, { width: naturalWidth, height: naturalHeight });
            }}
          />
        ))}
      {visualCount > 1 && (
        <span className="social-compose-order" aria-hidden="true">
          {visualIndex + 1}
        </span>
      )}
      <Button
        className="social-compose-remove"
        type="button"
        disabled={disabled}
        onClick={remove}
        aria-label={`Bỏ tệp ${item.file.name}`}
      >
        <Icon name="close" />
      </Button>
      {visualCount > 1 && (
        <div className="social-compose-reorder">
          <Button
            className="social-compose-step"
            type="button"
            disabled={disabled || visualIndex === 0}
            onClick={() => onMove(-1)}
            aria-label={`Đưa ${item.file.name} lên trước`}
          >
            <Icon name="chevronLeft" />
          </Button>
          <Button
            className="social-compose-step"
            type="button"
            disabled={disabled || visualIndex === visualCount - 1}
            onClick={() => onMove(1)}
            aria-label={`Đưa ${item.file.name} ra sau`}
          >
            <Icon name="chevron" />
          </Button>
        </div>
      )}
    </m.li>
  );
}

function AudioAttachmentRow({
  item,
  disabled,
  remove,
}: {
  item: Attachment;
  disabled: boolean;
  remove: () => void;
}) {
  return (
    <li>
      <span className="social-audio-icon" aria-hidden="true">
        <Icon name="audio" />
      </span>
      <span>{item.file.name}</span>
      <Button
        className="social-icon-button"
        type="button"
        disabled={disabled}
        onClick={remove}
        aria-label={`Bỏ tệp ${item.file.name}`}
      >
        <Icon name="close" />
      </Button>
    </li>
  );
}

export function AttachmentList({
  attachments,
  disabled,
  remove,
  reorder,
}: {
  attachments: Attachment[];
  disabled: boolean;
  remove: (id: number) => void;
  reorder: (fromId: number, toId: number) => void;
}) {
  const [sizes, setSizes] = useState<Record<number, MediaSize>>({});
  if (!attachments.length) return null;

  const visual = attachments.filter((item) => item.kind !== "audio");
  const audio = attachments.filter((item) => item.kind === "audio");
  const { layout } = resolveMediaLayout(
    visual.map((item) => sizes[item.id] ?? { width: null, height: null }),
  );
  const handleDimensions = (id: number, size: MediaSize) => {
    setSizes((current) => {
      const prev = current[id];
      if (prev && prev.width === size.width && prev.height === size.height) return current;
      return { ...current, [id]: size };
    });
  };

  return (
    <section className="social-compose-media" aria-label="Tệp đính kèm">
      {visual.length > 0 && (
        <>
          <ul
            className={
              visual.length === 1
                ? "social-media-single social-compose-grid"
                : "social-media-grid social-compose-grid"
            }
            data-layout={layout}
            data-count={visual.length}
            data-composer="true"
            data-overflow-rows={visual.length > 5 || undefined}
            aria-label="Xem trước ảnh và video đính kèm"
          >
            <AnimatePresence initial={false}>
              {visual.map((item, visualIndex) => (
                <VisualAttachmentTile
                  key={item.id}
                  item={item}
                  visualIndex={visualIndex}
                  visualCount={visual.length}
                  disabled={disabled}
                  onDimensions={handleDimensions}
                  onMove={(direction) => {
                    const target = visual[visualIndex + direction];
                    if (target) reorder(item.id, target.id);
                  }}
                  remove={() => remove(item.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
          {visual.length > 5 && (
            <p className="social-compose-media-hint">
              5 mục đầu hiển thị trên bảng tin · +{visual.length - 5} mục trong trình xem
            </p>
          )}
        </>
      )}
      {audio.length > 0 && (
        <ul className="social-attachments" aria-label="Tệp âm thanh đính kèm">
          {audio.map((item) => (
            <AudioAttachmentRow
              key={item.id}
              item={item}
              disabled={disabled}
              remove={() => remove(item.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
