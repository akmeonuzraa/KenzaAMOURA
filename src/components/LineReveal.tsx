import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "../lib/utils";

interface LineRevealProps {
  /** Plain text that is split into visual lines after measuring the layout. */
  text: string;
  /** Classes for the outer element (inherits heading styles). */
  className?: string;
  /** Classes applied to each animated line (e.g. a gradient fill). */
  lineClassName?: string;
  /** Seconds before the first line starts. */
  delay?: number;
  /** Seconds between consecutive lines. */
  stagger?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Groups the word spans of the current render into lines by their offsetTop. */
function measureLines(root: HTMLElement): string[] {
  const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
  if (words.length === 0) return [];

  const lines: string[] = [];
  let currentTop: number | null = null;
  for (const word of words) {
    const top = word.offsetTop;
    if (currentTop === null || Math.abs(top - currentTop) > 2) {
      lines.push("");
      currentTop = top;
    }
    lines[lines.length - 1] += (lines[lines.length - 1] ? " " : "") + (word.textContent ?? "");
  }
  return lines;
}

/**
 * Signature heading entrance: each visual line of the text rises from behind
 * a mask, staggered line by line. The text is measured before first paint
 * (layout effect), so visitors never see the unmasked version. Falls back to
 * plain text when the visitor prefers reduced motion or measurement fails.
 */
export default function LineReveal({ text, className, lineClassName, delay = 0, stagger = 0.09 }: LineRevealProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);

  useLayoutEffect(() => {
    if (reduce) return;
    const root = rootRef.current;
    if (!root) return;

    const measure = () => {
      const next = measureLines(root);
      if (next.length === 0) return;
      setLines((prev) => {
        if (prev && prev.length === next.length && prev.every((line, index) => line === next[index])) return prev;
        return next;
      });
    };

    measure();
    // Re-measure when the box changes (resize, webfont swap altering wraps).
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [text, reduce]);

  if (reduce) {
    return <span className={className}>{text}</span>;
  }

  const words = text.trim().split(/\s+/);

  return (
    <motion.span
      ref={rootRef}
      className={cn("block", className)}
      // The observer sits on the unclipped root: a line clipped by its own
      // mask would report "not intersecting" forever and never animate.
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {lines === null ? (
        // Measurement pass: plain words (never painted — replaced in the
        // layout effect before the browser gets a chance to draw).
        words.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span data-word="" className="inline-block">
              {word}
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))
      ) : (
        lines.map((line, index) => (
          <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
            <motion.span
              className={cn("block", lineClassName)}
              variants={{
                hidden: { y: "115%" },
                show: { y: 0, transition: { duration: 0.85, ease: EASE } },
              }}
            >
              <span data-word="">{line}</span>
            </motion.span>
          </span>
        ))
      )}
    </motion.span>
  );
}
