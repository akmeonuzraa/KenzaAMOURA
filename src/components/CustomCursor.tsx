import { useEffect, useRef } from "react";

const INTERACTIVE =
  "a, button, input, textarea, select, label, summary, [role='button'], [role='link'], .card-lift";

/**
 * Custom cursor: an instant dot plus a lagging ring. The ring swells over
 * interactive elements and both press inward on mouse-down. Only rendered
 * for precise pointers without prefers-reduced-motion — everywhere else the
 * native cursor stays untouched (the `has-custom-cursor` class is what
 * hides it in CSS).
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const state = { x: -100, y: -100, rx: -100, ry: -100, scale: 1, target: 1, shown: false, down: false };

    const onMove = (event: PointerEvent) => {
      state.x = event.clientX;
      state.y = event.clientY;
      if (!state.shown) {
        state.shown = true;
        state.rx = state.x;
        state.ry = state.y;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      const hit = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
      state.target = hit ? 2 : 1;
    };
    const onDown = () => {
      state.down = true;
    };
    const onUp = () => {
      state.down = false;
    };
    const onLeave = () => {
      state.shown = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    let frame = window.requestAnimationFrame(function tick() {
      state.rx += (state.x - state.rx) * 0.18;
      state.ry += (state.y - state.ry) * 0.18;
      const goal = state.target * (state.down ? 0.82 : 1);
      state.scale += (goal - state.scale) * 0.16;
      const scale = state.scale.toFixed(3);
      dot.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.transform = `translate3d(${state.rx}px, ${state.ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      frame = window.requestAnimationFrame(tick);
    });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[10000]">
      <div ref={ringRef} className="cursor-ring opacity-0" />
      <div ref={dotRef} className="cursor-dot opacity-0" />
    </div>
  );
}
