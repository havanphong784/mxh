import { useEffect } from "react";

const SPOTLIGHT_SELECTOR =
  ".rail, .side-block, .social-post, .social-composer, .notif-panel, .msg-panel, .mx-inbox-panel, .mx-search-card, .people-panel, .gate-main";
const BUTTON_SELECTOR = '.button, [data-slot="button"]';
const MAGNETIC_SELECTOR = ".button-primary, .msg-send-btn, .mx-search-submit";
const MAX_MAGNET_PX = 1.5;
const LERP_FACTOR = 0.22;
const SETTLE_EPSILON = 0.4;

export function usePointerEffects(): void {
  useEffect(() => {
    const enabled = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    const root = document.documentElement;
    let softOrb: HTMLElement | null = null;
    let coreOrb: HTMLElement | null = null;
    let rafId = 0;
    let activeCard: HTMLElement | null = null;
    let activeButton: HTMLElement | null = null;
    let hasStagePosition = false;
    let stageActive = false;
    let targetX = -999;
    let targetY = -999;
    let smoothX = -999;
    let smoothY = -999;
    let pendingTarget: EventTarget | null = null;

    const getOrbs = () => {
      if (!softOrb?.isConnected) {
        softOrb = document.querySelector<HTMLElement>('[data-pointer-orb="soft"]');
      }
      if (!coreOrb?.isConnected) {
        coreOrb = document.querySelector<HTMLElement>('[data-pointer-orb="core"]');
      }
    };

    const setOrbTransform = (el: HTMLElement | null, x: number, y: number) => {
      if (!el) return;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const clearCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.removeAttribute("data-pointer-active");
      card.style.removeProperty("--px");
      card.style.removeProperty("--py");
    };

    const clearButton = (button: HTMLElement | null) => {
      if (!button) return;
      button.removeAttribute("data-pointer-btn");
      button.style.removeProperty("--bx");
      button.style.removeProperty("--by");
      button.style.removeProperty("--mag-x");
      button.style.removeProperty("--mag-y");
    };

    const updateTargets = () => {
      const targetEl = pendingTarget instanceof Element ? pendingTarget : null;

      const nextCard = targetEl
        ? (targetEl.closest(SPOTLIGHT_SELECTOR) as HTMLElement | null)
        : null;
      if (activeCard && activeCard !== nextCard) clearCard(activeCard);
      activeCard = nextCard;
      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        activeCard.style.setProperty(
          "--px",
          `${Math.round(targetX - rect.left + activeCard.scrollLeft)}px`,
        );
        activeCard.style.setProperty(
          "--py",
          `${Math.round(targetY - rect.top + activeCard.scrollTop)}px`,
        );
        activeCard.dataset.pointerActive = "true";
      }

      const nextButton = targetEl
        ? (targetEl.closest(BUTTON_SELECTOR) as HTMLElement | null)
        : null;
      if (activeButton && activeButton !== nextButton) clearButton(activeButton);
      activeButton = nextButton;
      if (activeButton) {
        const isDisabled =
          activeButton.hasAttribute("disabled") ||
          activeButton.getAttribute("aria-disabled") === "true";
        if (isDisabled) {
          clearButton(activeButton);
        } else {
          const rect = activeButton.getBoundingClientRect();
          const localX = targetX - rect.left;
          const localY = targetY - rect.top;
          activeButton.style.setProperty("--bx", `${Math.round(localX)}px`);
          activeButton.style.setProperty("--by", `${Math.round(localY)}px`);
          activeButton.dataset.pointerBtn = "true";

          if (activeButton.matches(MAGNETIC_SELECTOR) && rect.width > 0 && rect.height > 0) {
            const normX = Math.max(-1, Math.min(1, (localX / rect.width - 0.5) * 2));
            const normY = Math.max(-1, Math.min(1, (localY / rect.height - 0.5) * 2));
            activeButton.style.setProperty("--mag-x", `${(normX * MAX_MAGNET_PX).toFixed(2)}px`);
            activeButton.style.setProperty("--mag-y", `${(normY * MAX_MAGNET_PX).toFixed(2)}px`);
          }
        }
      }
    };

    const tick = () => {
      rafId = 0;
      if (!hasStagePosition) {
        smoothX = targetX;
        smoothY = targetY;
        hasStagePosition = true;
      } else {
        smoothX += (targetX - smoothX) * LERP_FACTOR;
        smoothY += (targetY - smoothY) * LERP_FACTOR;
      }

      getOrbs();
      setOrbTransform(coreOrb, Math.round(targetX), Math.round(targetY));
      setOrbTransform(softOrb, Number(smoothX.toFixed(1)), Number(smoothY.toFixed(1)));
      if (!stageActive) {
        stageActive = true;
        root.dataset.pointerStage = "active";
      }

      // Trailing frames only move the background reflection, without measuring layout.
      if (pendingTarget) {
        updateTargets();
        pendingTarget = null;
      }

      const dx = Math.abs(targetX - smoothX);
      const dy = Math.abs(targetY - smoothY);
      if (dx > SETTLE_EPSILON || dy > SETTLE_EPSILON) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        smoothX = targetX;
        smoothY = targetY;
        setOrbTransform(softOrb, Math.round(smoothX), Math.round(smoothY));
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      pendingTarget = event.target;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (activeButton) {
        activeButton.style.removeProperty("--mag-x");
        activeButton.style.removeProperty("--mag-y");
      }
    };

    const resetAll = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      hasStagePosition = false;
      stageActive = false;
      pendingTarget = null;
      delete root.dataset.pointerStage;
      if (softOrb) softOrb.style.removeProperty("transform");
      if (coreOrb) coreOrb.style.removeProperty("transform");
      clearCard(activeCard);
      clearButton(activeButton);
      activeCard = null;
      activeButton = null;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", resetAll);
    window.addEventListener("blur", resetAll);
    enabled.addEventListener("change", resetAll);
    window.addEventListener("scroll", resetAll, { passive: true, capture: true });

    return () => {
      resetAll();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", resetAll);
      window.removeEventListener("blur", resetAll);
      enabled.removeEventListener("change", resetAll);
      window.removeEventListener("scroll", resetAll, true);
    };
  }, []);
}
