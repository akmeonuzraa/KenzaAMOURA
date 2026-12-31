import { useEffect, useRef } from "react";

/**
 * Custom cursor: a single accent dot that tracks the pointer exactly —
 * no lag, no ring, no scaling. Only rendered for precise pointers without
 * prefers-reduced-motion — everywhere else the native cursor stays
 * untouched (the `has-custom-cursor` class is what hides it in CSS).
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dot = dotRef.current;
    if (!dot) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const state = { x: -100, y: -100, shown: false };

    const onMove = (event: PointerEvent) => {
      state.x = event.clientX;
      state.y = event.clientY;
      if (!state.shown) {
        state.shown = true;
        dot.style.opacity = "1";
      }
      dot.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) translate(-50%, -50%)`;
    };
    const onLeave = () => {
      state.shown = false;
      dot.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[10000]">
      <div ref={dotRef} className="cursor-dot opacity-0" />
    </div>
  );
}
