import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before animating in. */
  delay?: number;
  /** Vertical offset in px. */
  y?: number;
  /**
   * IntersectionObserver root margin. The default pulls the trigger point
   * 8% up from the viewport bottom; content pinned at the very end of the
   * page can never reach that line, so pass "0px" for it.
   */
  margin?: string;
}

/**
 * Fades and lifts its children into view once, when scrolled near.
 * Automatically disabled for visitors who prefer reduced motion.
 */
export default function Reveal({ children, className, delay = 0, y = 22, margin = "0px 0px -8% 0px" }: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
