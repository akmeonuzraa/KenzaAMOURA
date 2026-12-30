import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { socials } from "../lib/content";
import {
  GITHUB_USERNAME,
  languageColor,
  latestRepos,
  topLanguages,
  useGitHub,
  type ContributionDay,
} from "../lib/github";
import { useI18n } from "../lib/i18n";
import { useNearViewport } from "../lib/useNearViewport";
import { cn } from "../lib/utils";
import { AlertIcon, ArrowUpRight, GitHubIcon, RepoIcon, StarIcon } from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";

type Cell = ContributionDay | null;

/** Arrange contribution days into Sunday-first week columns. */
function groupByWeeks(days: ContributionDay[]): Cell[][] {
  if (days.length === 0) return [];
  const weeks: Cell[][] = [];
  const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  let week: Cell[] = new Array<Cell>(firstDow).fill(null);

  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

function StatTile({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  const { locale } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const format = useMemo(() => (n: number) => n.toLocaleString(locale), [locale]);

  // Digits only — "1 234" / "1,234" both parse; "--" stays static.
  const digits = value.replace(/\D/g, "");
  const target = digits ? Number(digits) : null;
  const [display, setDisplay] = useState(value);
  const [counting, setCounting] = useState(false);

  // Count up from zero the first time the tile scrolls into view, then snap
  // to the original string so the final separators always match exactly.
  useEffect(() => {
    if (!inView || reduce || target === null || target < 1) return;
    let frame = 0;
    const start = performance.now();
    setCounting(true);
    setDisplay(format(0));
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1100);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(format(Math.round(eased * target)));
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
        setCounting(false);
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [inView, reduce, target, format, value]);

  return (
    <div className="glass rounded-2xl p-3">
      <p
        ref={ref}
        className={cn(
          "text-lg font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-xl",
          accent ? "text-accent-ink" : "text-ink",
        )}
      >
        {/* While counting, assistive tech gets the final value up front. */}
        <span aria-hidden={counting || undefined}>{display}</span>
        {counting ? <span className="sr-only">{value}</span> : null}
      </p>
      <p className="mt-1.5 font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.16em] text-muted">{label}</p>
    </div>
  );
}

function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="shimmer h-[84px] rounded-2xl" />
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2" aria-hidden="true">
        <div className="shimmer h-[240px] rounded-2xl" />
        <div className="shimmer h-[240px] rounded-2xl" />
      </div>
      <div className="shimmer mt-3 h-[150px] rounded-2xl" aria-hidden="true" />
    </div>
  );
}

export default function GitHubSection() {
  const { t, locale, lang } = useI18n();
  const [anchorRef, near] = useNearViewport<HTMLDivElement>("420px");
  const { data, status, retry } = useGitHub(near);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contributionDays = data?.contributions?.days;
  const weeks = useMemo(() => groupByWeeks(contributionDays ?? []), [contributionDays]);

  // Keep the most recent weeks visible on narrow screens.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks, lang]);

  const dayFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale],
  );
  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }),
    [locale],
  );

  const formatIsoDay = (iso: string) => dayFormat.format(new Date(`${iso}T00:00:00Z`));
  const formatDate = (iso: string) => dateFormat.format(new Date(iso));
  const formatNumber = (value: number) => value.toLocaleString(locale);

  const renderBody = () => {
    if (status === "error") {
      return (
        <Reveal>
          <div className="glass flex flex-col items-start gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-ink">
                <AlertIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.01em] text-ink">{t.github.errorTitle}</h3>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{t.github.errorBody}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button type="button" onClick={retry} className="btn btn-ghost !px-4 !py-2.5 text-xs">
                {t.github.retry}
              </button>
              <a
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary !px-4 !py-2.5 text-xs"
              >
                <GitHubIcon className="h-4 w-4" />
                {t.github.viewProfile}
              </a>
            </div>
          </div>
        </Reveal>
      );
    }

    if (status !== "success" || !data) {
      return <LoadingState label={t.github.loading} />;
    }

    const repos = latestRepos(data.repos, 4);
    const langs = topLanguages(data.repos, 4);
    const calendar = data.contributions;
    const firstDay = calendar?.days[0]?.date;
    const lastDay = calendar?.days[calendar.days.length - 1]?.date;
    const dateRange = firstDay && lastDay ? `${formatIsoDay(firstDay)} – ${formatIsoDay(lastDay)}` : "";
    const tooltipFor = (day: ContributionDay) =>
      (day.count === 1 ? t.github.contribTooltipOne : t.github.contribTooltip)
        .replace("{count}", String(day.count))
        .replace("{date}", formatIsoDay(day.date));

    return (
      <Reveal>
        {/* Headline stats */}
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <StatTile label={t.github.repos} value={formatNumber(data.user.public_repos)} />
          <StatTile label={t.github.followers} value={formatNumber(data.user.followers)} />
          <StatTile label={t.github.following} value={formatNumber(data.user.following)} />
          <StatTile
            label={t.github.year}
            value={calendar ? formatNumber(calendar.total) : "--"}
            accent
          />
        </div>

        <div className="mt-2.5 grid gap-2.5 lg:grid-cols-2">
          {/* Latest repositories */}
          <div className="glass rounded-2xl p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="eyebrow text-accent-ink">{t.github.latest}</h3>
              <a
                href={`${socials.github}?tab=repositories`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink"
              >
                @{GITHUB_USERNAME}
                <ArrowUpRight className="h-3.5 w-3.5" />
                <span className="sr-only"> ({t.projects.opensNewTab})</span>
              </a>
            </div>

            <ul className="mt-2 space-y-1">
              {repos.map((repo) => (
                <li key={repo.id}>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${repo.name} -- ${t.github.viewRepo} (${t.projects.opensNewTab})`}
                    className="group -mx-2 flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-panel-2"
                  >
                    <RepoIcon className="mt-1 h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent-ink" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-mono text-[12px] font-medium text-ink transition-colors group-hover:text-accent-ink">
                          {repo.name}
                        </span>
                        {repo.stargazers_count > 0 ? (
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-muted">
                            <StarIcon className="h-3 w-3" />
                            {repo.stargazers_count}
                            <span className="sr-only"> {t.github.stars}</span>
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-muted">
                        {repo.description ?? t.github.noDescription}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-muted">
                        {repo.language ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: languageColor(repo.language) }}
                            />
                            {repo.language}
                          </span>
                        ) : null}
                        <span>
                          {t.github.updated} {formatDate(repo.pushed_at ?? repo.updated_at)}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-ink" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Top languages */}
          <div className="glass rounded-2xl p-3.5 sm:p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="eyebrow text-accent-ink">{t.github.topLangs}</h3>
              <span className="font-mono text-[10px] text-muted">{t.github.langNote}</span>
            </div>

            {langs.length > 0 ? (
              <ul className="mt-4 space-y-3.5">
                {langs.map((language) => (
                  <li key={language.name}>
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="inline-flex items-center gap-2 text-ink-soft">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: languageColor(language.name) }}
                        />
                        {language.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-muted">
                        {Math.round(language.percent)}%
                      </span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, language.percent)}%`,
                          backgroundColor: languageColor(language.name),
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted">--</p>
            )}
          </div>
        </div>

        {/* Contribution calendar */}
        <div className="glass mt-3 rounded-2xl p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="eyebrow text-accent-ink">{t.github.contributions}</h3>
            {dateRange ? <p className="font-mono text-[11px] text-muted">{dateRange}</p> : null}
          </div>

          {calendar && weeks.length > 0 ? (
            <>
              <div ref={scrollRef} className="thin-scroll mt-4 overflow-x-auto pb-2">
                <div
                  role="img"
                  aria-label={`${t.github.contributionSummary} -- ${calendar.total} ${t.github.contributions.toLowerCase()} (${dateRange})`}
                  className="flex w-full min-w-[480px] gap-[2px]"
                >
                  {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="flex min-w-0 flex-1 flex-col gap-[2px]" aria-hidden="true">
                      {week.map((day, dayIndex) =>
                        day ? (
                          <span
                            key={day.date}
                            title={tooltipFor(day)}
                            className={cn(
                              `contrib-${Math.min(4, Math.max(0, Math.round(day.level)))}`,
                              "aspect-square w-full rounded-[2px]",
                            )}
                          />
                        ) : (
                          <span key={`empty-${dayIndex}`} className="aspect-square w-full" />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[11px] text-muted">
                  <span className="text-ink-soft">{formatNumber(calendar.total)}</span>{" "}
                  {t.github.contributions.toLowerCase()}
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted" aria-hidden="true">
                  <span>{t.github.less}</span>
                  {[0, 1, 2, 3, 4].map((level) => (
                    <span key={level} className={`contrib-${level} h-[8px] w-[8px] rounded-[2px]`} />
                  ))}
                  <span>{t.github.more}</span>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-muted">{t.github.contribEmpty}</p>
          )}
        </div>
      </Reveal>
    );
  };

  return (
    <Section id="github" index="05" eyebrow={t.github.eyebrow} title={t.github.title} intro={t.github.intro}>
      <div ref={anchorRef}>{renderBody()}</div>
    </Section>
  );
}
