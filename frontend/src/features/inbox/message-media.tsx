import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE_SNAP } from "@/shared/lib/motion";
import { Button } from "@/shared/ui/button";
import type { MessageMedia as Media } from "./data";

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 28 : -28, scale: 0.985 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -28 : 28, scale: 0.985 }),
};

export function MessageAttachmentPreview({ file, alt }: { file: File; alt: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);
  return url ? <img src={url} alt={alt} /> : null;
}

export function MessageMedia({ items }: { items: Media[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);
  const close = useCallback(() => {
    dialog.current?.close();
    setSelected(null);
    opener.current?.focus();
  }, []);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const closeBackdrop = (event: MouseEvent) => {
      if (event.target === element) close();
    };
    const closeOnCancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    const moveOnArrow = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      setSelected((value) => {
        const direction = event.key === "ArrowRight" ? 1 : -1;
        return ((value ?? 0) + direction + items.length) % items.length;
      });
    };
    element.addEventListener("click", closeBackdrop);
    element.addEventListener("cancel", closeOnCancel);
    element.addEventListener("keydown", moveOnArrow);
    return () => {
      element.removeEventListener("click", closeBackdrop);
      element.removeEventListener("cancel", closeOnCancel);
      element.removeEventListener("keydown", moveOnArrow);
    };
  }, [close, items.length]);
  const move = (direction: number) =>
    setSelected((value) => ((value ?? 0) + direction + items.length) % items.length);
  const [slide, setSlide] = useState({ index: selected ?? 0, dir: 1 });
  let slideDir = slide.dir;
  if (selected !== null && slide.index !== selected) {
    slideDir = selected >= slide.index ? 1 : -1;
    setSlide({ index: selected, dir: slideDir });
  }
  if (!items.length) return null;
  return (
    <>
      <div className="mx-message-images">
        {items.map((item, index) => (
          <Button
            type="button"
            key={item.id}
            aria-label={`Xem ảnh ${index + 1}`}
            onClick={(event) => {
              opener.current = event.currentTarget;
              setSelected(index);
            }}
          >
            <img
              src={item.url}
              width={item.width}
              height={item.height}
              alt={`Ảnh ${index + 1}`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.alt = "Không tải được ảnh";
              }}
            />
          </Button>
        ))}
      </div>
      <dialog ref={dialog} className="mx-image-viewer" aria-label="Xem ảnh">
        {selected !== null && (
          <div className="mx-image-viewer-content">
            <Button type="button" className="button" onClick={close} autoFocus>
              Đóng ảnh
            </Button>
            <AnimatePresence mode="wait" initial={false} custom={slideDir}>
              <m.img
                key={items[selected].id}
                src={items[selected].url}
                alt={`Ảnh ${selected + 1}`}
                custom={slideDir}
                variants={SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2, ease: EASE_SNAP }}
              />
            </AnimatePresence>
            <div className="mx-image-controls">
              <Button
                className="button"
                type="button"
                disabled={items.length < 2}
                onClick={() => move(-1)}
              >
                Ảnh trước
              </Button>
              <span>
                {selected + 1} / {items.length}
              </span>
              <Button
                className="button"
                type="button"
                disabled={items.length < 2}
                onClick={() => move(1)}
              >
                Ảnh sau
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
