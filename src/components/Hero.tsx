import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
import LineReveal from "./LineReveal";
import {
  ArrowDown,
  ClockIcon,
  DownloadIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
} from "./Icons";

const ParticleField = lazy(() => import("./ParticleField"));

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatTime(timeZone: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date());
  } catch {
    return "";
  }
}

/** Live local time in Casablanca, refreshed every 20 seconds. */
function useLocalTime(timeZone: string, locale: string): string {
  const [time, setTime] = useState(() => formatTime(timeZone, locale));

  useEffect(() => {
    setTime(formatTime(timeZone, locale));
    const id = window.setInterval(() => setTime(formatTime(timeZone, locale)), 20_000);
    return () => window.clearInterval(id);
  }, [timeZone, locale]);

  return time;
}

/**
 * Defer loading three.js until the main thread is idle so it never competes
 * with first paint or the LCP text. Skipped for reduced motion / data saver.
 */
function useDeferredCanvas(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    let timeoutId = 0;
    let idleId = 0;

    timeoutId = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      } else {
        setReady(true);
      }
    }, 800);

    return () => {
      window.clearTimeout(timeoutId);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  return ready;
}

export default function Hero() {
  const { t, pick, locale } = useI18n();
  const time = useLocalTime(profile.timeZoneIana, locale);
  const showCanvas = useDeferredCanvas();
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  // The hero exits slower than the page and tilts away, so the next section
  // feels like it flows in over it instead of simply following it.
  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 6]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.965]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.3]);

  const newTab = ` (${t.projects.opensNewTab})`;

  // Staged load-in for everything above the fold: each block rises into place
  // a beat after the previous one. Flattened entirely for reduced motion.
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.75, delay, ease: EASE },
        };

  return (
    <section
      ref={rootRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pb-8 pt-20 [perspective:1400px] [perspective-origin:50%_0%] sm:pb-10 sm:pt-24 lg:pb-12 lg:pt-28"
    >
      <motion.div
        className="page-panel"
        style={reduce ? undefined : { y, rotateX, scale, opacity, transformOrigin: "50% 0%" }}
      >
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-4 h-[560px] w-[560px] rounded-full bg-accent/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-accent-2/10 blur-[120px]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
        {/* Copy */}
        <div className="relative z-10">
          <motion.p
            {...rise(0.05)}
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-panel px-3.5 py-1.5 font-mono text-[11px] tracking-wide text-ink-soft"
          >
            <span className="pulse-dot" aria-hidden="true" />
            {pick(profile.availability)}
          </motion.p>

          <h1
            id="hero-title"
            className="mt-5 text-[clamp(3rem,9.5vw,6.2rem)] font-semibold leading-[0.88] tracking-[-0.05em]"
          >
            <span className="block font-light text-ink">
              <LineReveal text={profile.firstName} delay={0.14} />
            </span>
            <span className="block pb-1 font-extrabold">
              <LineReveal text={profile.lastName} lineClassName="text-gradient" delay={0.24} />
            </span>
          </h1>

          <motion.p
            {...rise(0.32)}
            className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent-ink sm:text-xs"
          >
            {pick(profile.role)}
          </motion.p>

          <motion.p {...rise(0.38)} className="mt-4 max-w-xl text-lg leading-snug text-ink-soft sm:text-xl">
            {pick(profile.tagline)}
          </motion.p>

          <motion.div
            {...rise(0.46)}
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-muted"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              {pick(profile.location)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="sr-only">{t.hero.localTime}: </span>
                <time>{time}</time> {profile.timezone}
              </span>
            </span>
          </motion.div>

          <motion.div {...rise(0.54)} className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#contact" className="btn btn-primary">
              {t.hero.contact}
              <ArrowDown className="h-4 w-4" />
            </a>
            <a href={profile.cvUrl} download className="btn btn-ghost">
              <DownloadIcon className="h-4 w-4" />
              {t.hero.cv}
            </a>
            <a href={socials.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <GitHubIcon className="h-4 w-4" />
              {t.hero.github}
            </a>
          </motion.div>

          <motion.ul {...rise(0.62)} className="mt-8 flex items-center gap-2.5" aria-label={t.hero.socials}>
            <li>
              <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`LinkedIn${newTab}`}>
                <LinkedInIcon className="h-4 w-4" />
              </a>
            </li>
            <li>
              <a href={socials.github} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`GitHub${newTab}`}>
                <GitHubIcon className="h-4 w-4" />
              </a>
            </li>
            <li>
              <a href={socials.instagram} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`Instagram${newTab}`}>
                <InstagramIcon className="h-4 w-4" />
              </a>
            </li>
            <li>
              <a href={`mailto:${socials.email}`} className="icon-btn" aria-label={`${t.connect.email}: ${socials.email}`}>
                <MailIcon className="h-4 w-4" />
              </a>
            </li>
          </motion.ul>
        </div>

        {/* Portrait + 3D field */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: reduce ? 0 : 0.18, ease: EASE }}
          className="relative mx-auto w-full max-w-[420px] lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 sm:h-[122%] sm:w-[132%]"
          >
            {showCanvas ? (
              <Suspense
                fallback={
                  <div className="h-full w-full rounded-full bg-[radial-gradient(circle,rgba(224,33,138,0.22),transparent_65%)]" />
                }
              >
                <ParticleField className="h-full w-full" />
              </Suspense>
            ) : (
              <div className="h-full w-full rounded-full bg-[radial-gradient(circle,rgba(224,33,138,0.2),transparent_65%)]" />
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[350px]">
            <span
              aria-hidden="true"
              className="absolute -left-3 -top-3 h-12 w-12 rounded-tl-[1.4rem] border-l-2 border-t-2 border-accent"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 h-12 w-12 rounded-br-[1.4rem] border-b-2 border-r-2 border-accent"
            />

            <figure className="glass relative rounded-[1.9rem] p-3 shadow-[var(--shadow)]">
              <div className="relative overflow-hidden rounded-[1.35rem] bg-bg-soft">
                <img
                  src={profile.photoUrl}
                  alt={t.hero.portraitAlt}
                  width={800}
                  height={1000}
                  className="aspect-[4/5] w-full object-cover"
                  decoding="async"
                />
              </div>
            </figure>

            <div className="glass-strong absolute -right-4 top-8 hidden items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft shadow-lg sm:flex">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.timezone} · Casablanca
            </div>
          </div>
        </motion.div>
      </div>
      </motion.div>
    </section>
  );
}
