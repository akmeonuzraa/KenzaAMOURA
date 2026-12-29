import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { otherRepos, projects, socials, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useNearViewport } from "../lib/useNearViewport";
import { clamp } from "../jungle/math";
import { JUNGLE_STOPS, type FxLevel, type Quality } from "../jungle/config";
import JungleErrorBoundary from "../jungle/JungleErrorBoundary";
import { hasWebGL } from "../jungle/webgl";
import { GitHubIcon, RepoIcon } from "./Icons";
import ProjectModal from "./ProjectModal";
import Reveal from "./Reveal";
import Section from "./Section";

// The 3D renderer is only fetched once the Projects section approaches the viewport.
const JungleScene = lazy(() => import("../jungle/JungleScene"));

function readQuality(): Quality {
  try {
    const saved = window.localStorage.getItem("kenza.jungle.quality");
    if (saved === "low" || saved === "high") return saved;
  } catch {
    /* storage blocked -- use the device-based default */
  }
  return window.matchMedia("(max-width: 768px)").matches ? "low" : "high";
}

function readFx(): FxLevel {
  try {
    const saved = window.localStorage.getItem("kenza.jungle.fx");
    if (saved === "subtle" || saved === "cinematic" || saved === "vivid") return saved;
  } catch {
    /* storage blocked -- use the default cinematic look */
  }
  return "cinematic";
}

function canUse3D(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return hasWebGL();
}

export default function Projects() {
  const { t, pick, lang } = useI18n();
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const [canRender3D] = useState(canUse3D);
  const [mode, setMode] = useState<"3d" | "2d">(() => (canRender3D ? "3d" : "2d"));
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [fx, setFx] = useState<FxLevel>(readFx);
  const [activeStop, setActiveStop] = useState(-1);
  const progressRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [viewportRef, near] = useNearViewport<HTMLDivElement>("600px");

  const trackMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    const sticky = track.firstElementChild as HTMLElement | null;
    const stickyHeight = sticky?.offsetHeight ?? window.innerHeight;
    const stickyTop = 76; // 4.75rem -- clears the fixed nav
    return { rect, stickyTop, scrollable: Math.max(1, rect.height - stickyHeight) };
  }, []);

  // Scroll progress drives the camera through a mutable ref (no 60fps React renders).
  useEffect(() => {
    if (mode !== "3d") return;
    const update = () => {
      const metrics = trackMetrics();
      if (!metrics) return;
      progressRef.current = clamp((metrics.stickyTop - metrics.rect.top) / metrics.scrollable, 0, 1);
    };
    update();

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [mode, trackMetrics]);

  const changeQuality = useCallback((next: Quality) => {
    setQuality(next);
    try {
      window.localStorage.setItem("kenza.jungle.quality", next);
    } catch {
      /* quality simply won't persist */
    }
  }, []);

  const changeFx = useCallback((next: FxLevel) => {
    setFx(next);
    try {
      window.localStorage.setItem("kenza.jungle.fx", next);
    } catch {
      /* fx level simply won't persist */
    }
  }, []);

  const goToStop = useCallback(
    (index: number) => {
      const metrics = trackMetrics();
      if (!metrics) return;
      const { rect, stickyTop, scrollable } = metrics;
      const top = window.scrollY + rect.top - stickyTop + JUNGLE_STOPS[index].u * scrollable;
      window.scrollTo({ top, behavior: "smooth" });
    },
    [trackMetrics],
  );

  const handleSceneError = useCallback(() => setMode("2d"), []);
  const handleSelectProject = useCallback((id: string) => {
    const project = projects.find((item) => item.id === id);
    if (project) setSelected(project);
  }, []);

  const activeStopProject = activeStop >= 0 ? projects.find((item) => item.id === JUNGLE_STOPS[activeStop]?.projectId) : undefined;

  return (
    <Section
      id="projects"
      index="02"
      eyebrow={t.projects.eyebrow}
      title={t.projects.title}
      intro={t.projects.intro}
    >
      <div ref={viewportRef}>
        {mode === "3d" ? (
          <>
            <div ref={trackRef} className="relative h-[280vh] sm:h-[320vh]">
              <div className="sticky top-[4.75rem] h-[calc(100dvh-5.25rem)] overflow-hidden rounded-2xl border border-line bg-[#08130f]">
                <JungleErrorBoundary onError={handleSceneError}>
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center font-mono text-xs tracking-wider text-[#b8d2c0]">
                        {t.projects.jungle.loading}
                      </div>
                    }
                  >
                    {near ? (
                      <JungleScene
                        progressRef={progressRef}
                        quality={quality}
                        fx={fx}
                        lang={lang}
                        onStopChange={setActiveStop}
                        onSelectProject={handleSelectProject}
                        selectedProjectId={selected?.id ?? null}
                        onError={handleSceneError}
                      />
                    ) : null}
                  </Suspense>
                </JungleErrorBoundary>

                <div className="jungle-vignette pointer-events-none absolute inset-0" />

                <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-6">
                  <p className="rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#e8f5ea] backdrop-blur-md">
                    {t.projects.jungle.scrollHint}
                  </p>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md">
                      <span className="px-2 font-mono text-[10px] uppercase tracking-wider text-white/60">
                        {t.projects.jungle.quality}
                      </span>
                      {(["low", "high"] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => changeQuality(level)}
                          aria-pressed={quality === level}
                          className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors ${
                            quality === level ? "bg-[#ff64b4] text-[#16060f]" : "text-white/75 hover:text-white"
                          }`}
                        >
                          {level === "low" ? t.projects.jungle.low : t.projects.jungle.high}
                        </button>
                      ))}
                    </div>
                    {quality === "high" ? (
                      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md">
                        <span className="px-2 font-mono text-[10px] uppercase tracking-wider text-white/60">
                          {t.projects.jungle.fx}
                        </span>
                        {(["subtle", "cinematic", "vivid"] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => changeFx(level)}
                            aria-pressed={fx === level}
                            className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors ${
                              fx === level ? "bg-[#ff64b4] text-[#16060f]" : "text-white/75 hover:text-white"
                            }`}
                          >
                            {t.projects.jungle.fxLevels[level]}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setMode("2d")}
                      className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/80 transition-colors hover:border-white/40 hover:text-white"
                    >
                      {t.projects.jungle.view2d}
                    </button>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <div className="mx-auto flex max-w-3xl flex-col gap-2.5">
                    {activeStopProject && activeStop >= 0 ? (
                      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ff64b4]/40 bg-black/60 px-4 py-3 backdrop-blur-md">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#ff9ad0]">
                            {t.projects.jungle.nearStop} · {t.projects.jungle.animals[JUNGLE_STOPS[activeStop].animal]}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-white">{activeStopProject.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelected(activeStopProject)}
                          aria-haspopup="dialog"
                          className="rounded-full bg-[#ff64b4] px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16060f] transition-colors hover:bg-[#ff86c7]"
                        >
                          {t.projects.jungle.openCard} ↗
                        </button>
                      </div>
                    ) : null}
                    <div className="flex items-center gap-2">
                      {JUNGLE_STOPS.map((stop, index) => (
                        <div key={stop.projectId} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/20">
                          <div
                            className="h-full bg-[#ff64b4] transition-[width] duration-500"
                            style={{ width: activeStop >= index ? "100%" : "0%" }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="pointer-events-auto flex flex-wrap gap-2">
                      {JUNGLE_STOPS.map((stop, index) => {
                        const project = projects.find((item) => item.id === stop.projectId);
                        return (
                          <button
                            key={stop.projectId}
                            type="button"
                            onClick={() => goToStop(index)}
                            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] backdrop-blur-md transition-colors ${
                              activeStop === index
                                ? "border-[#ff64b4] bg-[#ff64b4]/20 text-white"
                                : "border-white/15 bg-black/45 text-white/75 hover:border-white/40 hover:text-white"
                            }`}
                          >
                            <span className="text-[#ff9ad0]">
                              {t.projects.jungle.stop} {index + 1}
                            </span>{" "}
                            · {t.projects.jungle.animals[stop.animal]} · {project?.title ?? stop.projectId}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Reveal className="mt-8">
              <p className="eyebrow text-accent-ink">{t.projects.jungle.indexTitle}</p>
              <p className="mt-2 text-sm text-muted">{t.projects.jungle.indexNote}</p>
            </Reveal>
          </>
        ) : canRender3D ? (
          <p className="mb-4 text-sm text-muted">{t.projects.jungle.fallbackNote}</p>
        ) : null}

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-2">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.04} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong">
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  aria-haspopup="dialog"
                  aria-label={`${project.title} — ${t.projects.viewDetails}`}
                  className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink"
                />
                <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-bg-soft">
                  <img
                    src={project.cover}
                    alt=""
                    width={1280}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="eyebrow text-[10px] text-muted">{pick(project.category)}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-ink">{project.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{pick(project.summary)}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span key={tag} className="chip text-[10px]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-3 pt-1">
                    {project.links.repo && (
                      <a
                        href={project.links.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.projects.viewRepo} — ${project.title} (${t.projects.opensNewTab})`}
                        className="relative z-20 inline-flex items-center gap-2 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        {t.projects.viewRepo}
                      </a>
                    )}
                    {project.links.demo && (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.projects.demo} — ${project.title} (${t.projects.opensNewTab})`}
                        className="relative z-20 inline-flex items-center gap-2 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink"
                      >
                        <span aria-hidden="true">↗</span>
                        {t.projects.demo}
                      </a>
                    )}
                    <span className="ml-auto font-mono text-[11px] text-muted">{t.projects.viewDetails}</span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Smaller repos */}
        {otherRepos.length > 0 ? (
          <Reveal className="mt-8">
            <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div>
                <p className="eyebrow text-muted">{t.projects.otherRepos}</p>
                <p className="mt-1 text-sm text-ink-soft">{t.projects.otherReposNote}</p>
              </div>
              <ul className="flex flex-wrap gap-2">
                {otherRepos.map((repo) => (
                  <li key={repo.name}>
                    <a
                      href={`${socials.github}/${repo.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="chip font-mono text-[11px] transition-colors hover:border-accent hover:text-accent-ink"
                    >
                      <RepoIcon className="h-3.5 w-3.5" />
                      {repo.name}
                      <span className="text-muted">· {repo.language}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ) : null}

        <ProjectModal project={selected} onClose={closeModal} />
      </div>
    </Section>
  );
}
