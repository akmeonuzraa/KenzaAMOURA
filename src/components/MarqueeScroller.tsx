import { useEffect, useRef, type ReactNode } from "react";

interface MarqueeScrollerProps {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
  /** Seconds for one full loop at the automatic speed. */
  cycleSeconds?: number;
}

/**
 * Infinite auto-scrolling strip whose content can also be scrolled left/right
 * with a mouse wheel or touchpad (vertical wheel input is translated to
 * horizontal movement). Hovering never pauses or alters the strip.
 * Expects the track to contain two identical halves for the seamless loop.
 */
export default function MarqueeScroller({
  children,
  className = "",
  trackClassName = "",
  cycleSeconds = 30,
}: MarqueeScrollerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const halfWidth = () => el.scrollWidth / 2;
    const wrap = (value: number, half: number) => ((value % half) + half) % half;

    let pos = el.scrollLeft;
    let last = performance.now();
    let raf = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncFromNative = () => {
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const half = halfWidth();
      if (half > 0) {
        if (!reduceMotion.matches) {
          pos = wrap(pos + (half / cycleSeconds) * dt, half);
        } else {
          syncFromNative();
        }
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const half = halfWidth();
      if (half <= 0) return;
      const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (raw === 0) return;
      event.preventDefault();
      let delta = raw;
      if (event.deltaMode === 1) delta *= 32;
      else if (event.deltaMode === 2) delta *= el.clientWidth;
      syncFromNative();
      pos = wrap(pos + delta, half);
      el.scrollLeft = pos;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", syncFromNative, { passive: true });
    window.addEventListener("resize", syncFromNative);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", syncFromNative);
      window.removeEventListener("resize", syncFromNative);
    };
  }, [cycleSeconds]);

  return (
    <div ref={scrollRef} className={`marquee-scroller ${className}`}>
      <div className={trackClassName}>{children}</div>
    </div>
  );
}
