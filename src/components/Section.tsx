import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "../lib/utils";
import LineReveal from "./LineReveal";
import Reveal from "./Reveal";
import WordReveal from "./WordReveal";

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
 * Shared section shell — content of a page (pages themselves are switched
 * by the router's push transition):
 * - it drifts up slightly as it scrolls into view (subtle parallax),
 * - the heading rises line by line from behind masks,
 * - the intro rises word by word, content fades in staggered.
 * Automatically flattened for visitors who prefer reduced motion.
 */
export default function Section({ id, index, eyebrow, title, intro, children, className }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // 0 → the section enters from below the fold, 1 → its top reaches mid-screen.
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start center"] });
  const y = useTransform(enter, [0, 1], [40, 0]);

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className={cn("page-section relative", className)}>
      <motion.div className="page-panel" style={reduce ? undefined : { y }}>
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-ink">
              <span aria-hidden="true">{index}</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              <span>{eyebrow}</span>
            </p>
          </Reveal>

          <h2
            id={`${id}-title`}
            className="mt-4 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.85rem]"
          >
            {typeof title === "string" ? <LineReveal text={title} delay={0.1} /> : title}
          </h2>

          {intro ? (
            typeof intro === "string" ? (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[1.05rem]">
                <WordReveal text={intro} delay={0.26} />
              </p>
            ) : (
              <Reveal delay={0.3} y={16}>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[1.05rem]">{intro}</p>
              </Reveal>
            )
          ) : null}

          <Reveal className="mt-5 sm:mt-7" delay={0.32} y={16}>
            {children}
          </Reveal>
        </div>
      </motion.div>
    </section>
  );
}
