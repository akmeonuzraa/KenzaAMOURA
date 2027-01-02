import { useEffect, type RefObject } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

/** Fade-and-rise each .ed-reveal element as it enters the viewport. */
export function useEditorialReveal(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = scope.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const nodes = gsap.utils.toArray<HTMLElement>(".ed-reveal", root);
      nodes.forEach((node) => {
        gsap.fromTo(
          node,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 88%", once: true },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [scope]);
}
