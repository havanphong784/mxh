import { useEffect } from "react";

const SPOTLIGHT_SELECTOR =
  ".rail, .side-block, .social-post, .social-composer, .notif-panel, .msg-panel, .mx-inbox-panel, .mx-search-card, .people-panel, .gate-main";

export function usePointerEffects(): void {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const root = document.documentElement;
    let rafId = 0;
    let activeCard: HTMLElement | null = null;
    let latestX = 0;
    let latestY = 0;
    let pendingTarget: EventTarget | null = null;

    const clearCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.removeAttribute("data-pointer-active");
    };

    const flush = () => {
      rafId = 0;
      root.style.setProperty("--mx", `${latestX}px`);
      root.style.setProperty("--my", `${latestY}px`);
      root.dataset.pointerStage = "active";

      const nextCard =
        pendingTarget instanceof Element
          ? (pendingTarget.closest(SPOTLIGHT_SELECTOR) as HTMLElement | null)
          : null;

      if (activeCard && activeCard !== nextCard) {
        clearCard(activeCard);
      }
      activeCard = nextCard;

      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        activeCard.style.setProperty("--px", `${Math.round(latestX - rect.left)}px`);
        activeCard.style.setProperty("--py", `${Math.round(latestY - rect.top)}px`);
        activeCard.dataset.pointerActive = "true";
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      latestX = event.clientX;
      latestY = event.clientY;
      pendingTarget = event.target;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onPointerLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      delete root.dataset.pointerStage;
      clearCard(activeCard);
      activeCard = null;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      delete root.dataset.pointerStage;
      clearCard(activeCard);
    };
  }, []);
}
