import { useEffect } from "react";

const MAGNETIC_SELECTOR = ".btn, .icon-btn";
const TILT_SELECTOR = ".card-lift";

/**
 * Pointer micro-interactions for precise pointers:
 * - buttons and icon buttons lean toward the cursor (magnetic pull),
 * - cards tilt in 3D so they seem to face the cursor.
 * Transforms are written straight to the DOM on pointer events (no React
 * re-renders), re-projected on scroll so they never go stale, and skipped
 * entirely for touch pointers or reduced-motion visitors.
 */
export function usePointerFx(): void {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let magnetic: HTMLElement | null = null;
    let tilting: HTMLElement | null = null;
    let lastX = 0;
    let lastY = 0;
    let lastTarget: EventTarget | null = null;

    const resetMagnetic = () => {
      if (magnetic) {
        magnetic.style.transform = "";
        magnetic.classList.remove("is-magnetic");
      }
      magnetic = null;
    };
    const resetTilt = () => {
      if (tilting) {
        tilting.style.transform = "";
        tilting.classList.remove("is-tilting");
      }
      tilting = null;
    };

    const update = () => {
      const target = lastTarget instanceof Element ? lastTarget : null;

      const nextMagnetic = target?.closest<HTMLElement>(MAGNETIC_SELECTOR) ?? null;
      if (nextMagnetic !== magnetic) {
        resetMagnetic();
        magnetic = nextMagnetic;
        // While magnetized the transform transition is dropped (see CSS) so
        // the pull tracks the pointer directly; releasing re-enables it for
        // the eased return.
        magnetic?.classList.add("is-magnetic");
      }
      if (magnetic) {
        const rect = magnetic.getBoundingClientRect();
        const dx = lastX - (rect.left + rect.width / 2);
        const dy = lastY - (rect.top + rect.height / 2);
        magnetic.style.transform = `translate3d(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px, 0)`;
      }

      const nextTilting = target?.closest<HTMLElement>(TILT_SELECTOR) ?? null;
      if (nextTilting !== tilting) {
        resetTilt();
        tilting = nextTilting;
        tilting?.classList.add("is-tilting");
      }
      if (tilting) {
        const rect = tilting.getBoundingClientRect();
        const px = (lastX - rect.left) / rect.width - 0.5;
        const py = (lastY - rect.top) / rect.height - 0.5;
        tilting.style.transform = `perspective(900px) translateY(-4px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
      }
    };

    const onMove = (event: PointerEvent) => {
      lastX = event.clientX;
      lastY = event.clientY;
      lastTarget = event.target;
      update();
    };
    // The page can scroll under a stationary cursor (Lenis glide) — re-project
    // the transforms against the fresh rects instead of letting them go stale.
    const onScroll = () => update();
    const onLeaveWindow = () => {
      resetMagnetic();
      resetTilt();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onLeaveWindow);
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onLeaveWindow);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      resetMagnetic();
      resetTilt();
    };
  }, []);
}
