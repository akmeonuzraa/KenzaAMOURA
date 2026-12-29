import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Inertial ("app-like") smooth scrolling.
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

    const lenis = new Lenis({
      lerp: 0.11, // inertia: 1 = instant, 0 = glides forever
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      // Hash links (#projects, #contact…) glide through Lenis, which honours
      // the `scroll-padding-top` that keeps content clear of the fixed nav.
      anchors: true,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = window.requestAnimationFrame(raf);
    };
    frame = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);
}
