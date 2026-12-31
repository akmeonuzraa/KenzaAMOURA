import { motion, useScroll } from "framer-motion";
import { useI18n } from "../lib/i18n";
import { useRouter, type PagePath } from "../lib/router";
import { cn } from "../lib/utils";

/**
 * App-style page rail: fixed dots on the right edge, one per page of the
 * site. The active dot tracks the current route; labels fade in on hover;
 * clicking a dot pushes to that page. A scroll-progress line behind the
 * dots shows how far through the current page you are. Hidden on small
 * screens where the nav menu takes over.
 */
export default function SectionRail() {
  const { t } = useI18n();
  const { path } = useRouter();
  const { scrollYProgress } = useScroll();

  const pages: { path: PagePath; label: string }[] = [
    { path: "/", label: t.nav.home },
    { path: "/experience", label: t.experience.eyebrow },
    { path: "/projects", label: t.projects.eyebrow },
    { path: "/education", label: t.education.eyebrow },
    { path: "/about", label: t.about.eyebrow },
    { path: "/github", label: t.github.eyebrow },
    { path: "/contact", label: t.contact.eyebrow },
  ];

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

      {pages.map((page) => {
        const isActive = page.path === path;
        return (
          <a
            key={page.path}
            href={page.path}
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
              {page.label}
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
            <span className="sr-only">{page.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
