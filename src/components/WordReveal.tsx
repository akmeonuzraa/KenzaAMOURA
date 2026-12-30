import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "../lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface WordRevealProps {
  text: string;
  className?: string;
  /** Seconds before the first word starts rising. */
  delay?: number;
  /** Seconds between consecutive words. */
  stagger?: number;
}

/**
 * Body-copy reveal: words rise and fade in one after another when the
 * paragraph scrolls near. The words stay real text nodes between the
 * animated spans, so line wrapping and screen-reader output are untouched.
 * Automatically flattened for visitors who prefer reduced motion.
 */
export default function WordReveal({ text, className, delay = 0, stagger = 0.026 }: WordRevealProps) {
  const reduce = useReducedMotion();
  const words = text.trim().split(/\s+/);

  if (reduce) {
    return <span className={cn("word-reveal", className)}>{text}</span>;
  }

  return (
    <motion.span
      className={cn("word-reveal", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4, margin: "0px 0px -6% 0px" }}
      variants={{
        hidden: {},
        show: { transition: { delayChildren: delay, staggerChildren: stagger } },
      }}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: "0.45em" },
              show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
            }}
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
