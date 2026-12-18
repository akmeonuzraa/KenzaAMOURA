import { lazy, Suspense, useEffect, useState } from "react";
import { profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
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

  const newTab = ` (${t.projects.opensNewTab})`;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pb-14 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-4 h-[560px] w-[560px] rounded-full bg-accent/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-accent-2/10 blur-[120px]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
        {/* Copy */}
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-panel px-3.5 py-1.5 font-mono text-[11px] tracking-wide text-ink-soft">
            <span className="pulse-dot" aria-hidden="true" />
            {pick(profile.availability)}
          </p>

          <h1
            id="hero-title"
            className="mt-6 text-[clamp(3.4rem,11vw,7rem)] font-semibold leading-[0.88] tracking-[-0.05em]"
          >
            <span className="block font-light text-ink">{profile.firstName}</span>
            <span className="text-gradient block pb-1 font-extrabold">{profile.lastName}</span>
          </h1>

          <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent-ink sm:text-xs">
            {pick(profile.role)}
          </p>

          <p className="mt-4 max-w-xl text-xl leading-snug text-ink-soft sm:text-2xl">{pick(profile.tagline)}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-muted">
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
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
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
          </div>

          <ul className="mt-8 flex items-center gap-2.5" aria-label={t.hero.socials}>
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
          </ul>
        </div>

        {/* Portrait + 3D field */}
        <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none">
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
        </div>
      </div>
    </section>
  );
}
