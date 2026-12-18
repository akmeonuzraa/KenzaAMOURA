import { useEffect, useRef, useState } from "react";
import { navSections, type NavSectionId } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { cn } from "../lib/utils";
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from "./Icons";

export type Theme = "dark" | "light";

interface NavProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export default function Nav({ theme, onToggleTheme }: NavProps) {
  const { t, lang, setLang, languages } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState<NavSectionId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);

  // Scroll progress + active section (rAF-throttled, passive listener)
  useEffect(() => {
    let raf = 0;

    const measure = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 12);
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);

      let current: NavSectionId | null = null;
      for (const section of navSections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (top <= y + window.innerHeight * 0.35) current = section.id;
      }
      setActive((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Mobile menu: Escape to close, auto-close on desktop, scroll lock + initial focus
  useEffect(() => {
    if (!menuOpen) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onBreakpoint = () => {
      if (desktop.matches) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobilePanelRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const themeLabel = theme === "dark" ? t.theme.toLight : t.theme.toDark;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || menuOpen ? "glass-strong border-b border-line" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-2 px-5 sm:h-[4.5rem] sm:px-8">
        {/* Brand */}
        <a href="#top" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2 font-mono text-[12.5px] font-bold tracking-tight text-white shadow-[0_8px_20px_-8px_rgba(224,33,138,0.85)]">
            KA
          </span>
          <span className="hidden font-mono text-[13px] font-medium tracking-tight text-ink sm:inline">
            kenza<span className="text-accent-ink">.</span>amoura
          </span>
          <span className="sr-only"> — {t.nav.home}</span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label={t.nav.primary} className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {navSections.map((section) => {
              const isActive = active === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={section.href}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "relative rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3",
                      isActive ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {t.nav[section.id]}
                    {isActive ? (
                      <span aria-hidden="true" className="absolute inset-x-3 -bottom-0.5 h-px bg-accent" />
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Controls */}
        <div className="ml-auto flex items-center gap-1.5 lg:ml-3">
          <div
            role="group"
            aria-label={t.lang.label}
            className="flex items-center rounded-full border border-line bg-panel p-0.5"
          >
            {languages.map((code) => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={selected}
                  aria-label={`${code} — ${t.lang[code]}`}
                  title={t.lang[code]}
                  lang={code}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider transition-colors",
                    selected ? "bg-accent-strong text-white" : "text-muted hover:text-ink",
                  )}
                >
                  {code}
                </button>
              );
            })}
          </div>

          <button type="button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel} className="icon-btn">
            {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>

          <a href="#contact" className="btn btn-primary ml-1 hidden !px-4 !py-2 text-[13px] sm:inline-flex">
            {t.nav.contact}
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="icon-btn lg:hidden"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Reading progress */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px overflow-hidden">
        <div
          className="h-full origin-left bg-gradient-to-r from-accent to-accent-2"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Mobile menu */}
      {menuOpen ? (
        <div
          ref={mobilePanelRef}
          id="mobile-menu"
          className="glass-strong max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line lg:hidden"
        >
          <nav aria-label={t.nav.mobile} className="mx-auto w-full max-w-6xl px-5 py-5 sm:px-8">
            <ul className="grid gap-1">
              {navSections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={section.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active === section.id ? "location" : undefined}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-[15px] font-medium text-ink-soft transition-colors hover:bg-panel-2 hover:text-ink"
                  >
                    {t.nav[section.id]}
                    <span aria-hidden="true" className="font-mono text-[10px] tracking-widest text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <a href="#contact" onClick={() => setMenuOpen(false)} className="btn btn-primary mt-4 w-full">
              {t.hero.contact}
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
