import { useEffect } from "react";
import Lenis from "lenis";

// Kept outside React so navigation can sync the scroll position even when
// the smooth-scroll effect has been torn down (e.g. reduced motion).
let lenis: Lenis | null = null;

/**
 * Jump the scroll position to `y` immediately, keeping Lenis's internal
 * target in sync so the next wheel tick continues from there.
 * Used on every page navigation (each page owns its own scroll).
 */
export function syncScroll(y: number): void {
  if (lenis) {
    lenis.scrollTo(y, { immediate: true, force: true });
  } else {
    window.scrollTo(0, y);
  }
}

/**
 * Inertial ("app-like") smooth scrolling — inside the current page only:
 * the site is a set of real pages, and navigation resets the scroll.
 *
 * Lenis drives the real scroll position, so IntersectionObserver reveals,
 * framer-motion `useScroll` and the browser's own scroll events all keep
 * working unchanged. Disabled when the visitor prefers reduced motion —
 * the page then falls back to native scrolling.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const instance = new Lenis({
      lerp: 0.11, // inertia: 1 = instant, 0 = glides forever
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      // Hash links are page navigations now (see lib/router), so Lenis must
      // not intercept them.
      anchors: false,
    });
    lenis = instance;

    let frame = 0;
    const raf = (time: number) => {
      instance.raf(time);
      frame = window.requestAnimationFrame(raf);
    };
    frame = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frame);
      instance.destroy();
      lenis = null;
    };
  }, []);
}
