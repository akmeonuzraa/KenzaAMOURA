import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { useI18n } from "../lib/i18n";
import { cn } from "../lib/utils";

interface RailItem {
  id: string;
  label: string;
}

/**
 * App-style section rail: fixed dots on the right edge showing which "page"
 * of the site is on screen, with a scroll-progress line behind them. Labels
 * fade in on hover; clicking a dot glides to that section (Lenis handles the
 * anchor scroll). Hidden on small screens where the nav menu takes over.
 */
export default function SectionRail() {
  const { t } = useI18n();
  const [items, setItems] = useState<RailItem[]>([]);
  const [active, setActive] = useState("top");
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const readLabel = (section: HTMLElement): string => {
      if (section.id === "top") return t.nav.home;
      const eyebrow = section.querySelector(".eyebrow span:last-child");
      const heading = document.getElementById(section.getAttribute("aria-labelledby") ?? "");
      return (eyebrow?.textContent || heading?.textContent || section.id).trim();
    };

    setItems(sections.map((section) => ({ id: section.id, label: readLabel(section) })));
    if (sections.length === 0) return;

    // The section crossing the middle of the viewport is the active "page".
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
    // Labels only depend on the rendered locale; re-read when it changes.
  }, [t]);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label={t.nav.rail}
      className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex xl:right-4"
    >
      {/* Scroll progress track behind the dots */}
      <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1 h-[calc(100%-0.5rem)] w-px -translate-x-1/2 bg-line" />
      <motion.span
        aria-hidden="true"
        className="absolute left-1/2 top-1 h-[calc(100%-0.5rem)] w-px origin-top -translate-x-1/2 bg-accent"
        style={{ scaleY: scrollYProgress }}
      />

      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isActive ? "true" : undefined}
            className="group relative flex items-center"
          >
            <span
              aria-hidden="true"
              className={cn(
                "glass pointer-events-none absolute right-[calc(100%+0.65rem)] top-1/2 -translate-y-1/2 translate-x-1",
                "whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
                "opacity-0 shadow-lg transition duration-300 ease-out",
                "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                isActive && "text-accent-ink",
              )}
            >
              {item.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "block rounded-full transition duration-300 ease-out",
                isActive
                  ? "h-2.5 w-2.5 bg-accent shadow-[0_0_10px_var(--glow)]"
                  : "h-1.5 w-1.5 bg-line-strong group-hover:bg-ink-soft",
              )}
            />
            <span className="sr-only">{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
