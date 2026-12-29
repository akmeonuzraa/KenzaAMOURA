import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "../lib/utils";
import Reveal from "./Reveal";

interface SectionProps {
  id: string;
  /** Two-digit section index, e.g. "03". */
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shared section shell — treated as a *page* rather than a block of content:
 * - it flows in on scroll (slight 3D tilt that settles to flat),
 * - the top edge is a handoff line with a glow spill instead of plain spacing.
 * Automatically flattened for visitors who prefer reduced motion.
 */
export default function Section({ id, index, eyebrow, title, intro, children, className }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // 0 → the section enters from below the fold, 1 → its top reaches mid-screen.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [4.5, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [56, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.982, 1]);

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className={cn("page-section relative", className)}>
      <span className="page-handoff" aria-hidden="true" />
      <motion.div
        className="page-panel"
        style={reduce ? undefined : { rotateX, y, scale, transformOrigin: "50% 0%" }}
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-ink">
              <span aria-hidden="true">{index}</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              <span>{eyebrow}</span>
            </p>
            <h2
              id={`${id}-title`}
              className="mt-4 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.85rem]"
            >
              {title}
            </h2>
            {intro ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[1.05rem]">{intro}</p> : null}
          </Reveal>
          <div className="mt-5 sm:mt-7">{children}</div>
        </div>
      </motion.div>
    </section>
  );
}
