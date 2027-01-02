import { useEffect, useRef, useState } from "react";
import { editorialProjects, loc, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import {
  architectureEdges,
  matchesFilter,
  nodeKind,
  nodePositions,
  pipelineSteps,
  resultNote,
  type FilterKey,
} from "./architectureData";
import "./architecture.css";

interface ArchitectureMapProps {
  focusProjectId: string | null;
  onFocusConsumed: () => void;
}

const filterList: { key: FilterKey | null; label: { en: string; fr: string } }[] = [
  { key: null, label: loc("All", "Tout") },
  { key: "backend", label: loc("Backend", "Backend") },
  { key: "data", label: loc("Data", "Data") },
  { key: "ai", label: loc("AI", "IA") },
];

const smoothstep = (t: number) => t * t * (3 - 2 * t);

function FilterBar({
  active,
  onChange,
  label,
}: {
  active: FilterKey | null;
  onChange: (value: FilterKey | null) => void;
  label: string;
}) {
  const { pick } = useI18n();
  return (
    <div className="amp__filters" role="group" aria-label={label}>
      {filterList.map((filter) => (
        <button
          key={filter.key ?? "all"}
          type="button"
          className="amp__filter"
          aria-pressed={active === filter.key}
          onClick={() => onChange(filter.key)}
        >
          {pick(filter.label)}
        </button>
      ))}
    </div>
  );
}

function ProjectDetails({
  project,
  pick,
  t,
  showPipeline,
}: {
  project: Project;
  pick: (value: { en: string; fr: string }) => string;
  t: { projects: { repo: string; demo: string; video: string } };
  showPipeline: boolean;
}) {
  const note = resultNote(project);
  const steps = pipelineSteps(project);
  const preview = project.cover || project.screenshots?.[0]?.src || "";
  const hasVideo = project.id === "ged-2m" || project.id === "smart-video-counter";

  return (
    <>
      <div className="amp__preview">
        {preview ? (
          <img src={preview} alt={project.title} loading="lazy" decoding="async" />
        ) : (
          <div className="amp__preview-empty">
            <span className="amp__label">{pick(loc("Preview coming soon", "Aperçu à venir"))}</span>
            <span className="amp__preview-name">{project.title}</span>
          </div>
        )}
        {hasVideo ? <span className="amp__preview-badge">{t.projects.video}</span> : null}
      </div>

      <div className="amp__block">
        <h4>{pick(loc("Problem", "Problème"))}</h4>
        <p>{pick(project.summary)}</p>
      </div>
      <div className="amp__block">
        <h4>{pick(loc("Role", "Rôle"))}</h4>
        <p>{pick(project.context)}</p>
      </div>
      {showPipeline ? (
        <div className="amp__block">
          <h4>{pick(loc("Pipeline", "Pipeline"))}</h4>
          <ol className="amp__steps">
            {steps.map((step, index) => (
              <li key={`${project.id}-${index}`} className="amp__step">
                <span className="amp__step-kind">
                  {String(index + 1).padStart(2, "0")} · {step.kind}
                </span>
                <span>{pick(step.text)}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <div className="amp__block">
        <h4>{pick(loc("Stack", "Stack"))}</h4>
        {project.stack.length > 0 ? (
          <div className="amp__chips">
            {project.stack.map((item) => (
              <span key={item} className="amp__chip">
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p>{pick(project.summary)}</p>
        )}
      </div>
      <div className="amp__block">
        <h4>{pick(loc("Result", "Résultat"))}</h4>
        <p>{note ? pick(note) : pick(loc("Code and links below.", "Code et liens ci-dessous."))}</p>
      </div>
      <div className="amp__block">
        <h4>GitHub</h4>
        {project.links.repo ? (
          <a href={project.links.repo} target="_blank" rel="noreferrer" className="amp__link">
            {t.projects.repo} ↗
          </a>
        ) : null}
        {project.links.demo ? (
          <a href={project.links.demo} target="_blank" rel="noreferrer" className="amp__link ml-4">
            {t.projects.demo} ↗
          </a>
        ) : null}
      </div>
    </>
  );
}

export default function ArchitectureMap({ focusProjectId, onFocusConsumed }: ArchitectureMapProps) {
  const { t, pick } = useI18n();
  const [filter, setFilter] = useState<FilterKey | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileOpenId, setMobileOpenId] = useState<string>(editorialProjects[0].id);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const targetsRef = useRef<{ x: number; y: number; scale: number }[]>([]);

  const count = editorialProjects.length;
  const edges = architectureEdges(editorialProjects);
  const activeProject = editorialProjects[activeIndex];

  // Compute camera position targets for each node so the active node sits beside the card.
  useEffect(() => {
    const compute = () => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      const scale = Math.max(0.42, Math.min(1.05, Math.min(w / 1500, h / 950)));
      targetsRef.current = nodePositions.map((node) => ({
        x: w * 0.34 - node.x * scale,
        y: h * 0.52 - node.y * scale,
        scale,
      }));
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  // Scroll moves the camera from node to node; reduced motion shows the entire map statically.
  useEffect(() => {
    const track = trackRef.current;
    const camera = cameraRef.current;
    const desktop = typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;
    if (!track || !camera || !desktop) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        const viewport = viewportRef.current;
        const w = viewport?.clientWidth ?? window.innerWidth;
        const h = viewport?.clientHeight ?? window.innerHeight;
        const scale = Math.min(w / 1860, h / 1160);
        gsap.set(camera, { x: (w - 1800 * scale) / 2, y: (h - 1100 * scale) / 2, scale });
        return;
      }

      ScrollTrigger.create({
        id: "amp-scroll",
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate(self) {
          const targets = targetsRef.current;
          if (targets.length < 2) return;
          const p = self.progress * (count - 1);
          const i = Math.min(count - 2, Math.floor(p));
          const f = smoothstep(Math.min(1, Math.max(0, p - i)));
          const a = targets[i];
          const b = targets[i + 1];
          gsap.set(camera, {
            x: a.x + (b.x - a.x) * f,
            y: a.y + (b.y - a.y) * f,
            scale: a.scale + (b.scale - a.scale) * f,
          });
          const next = Math.min(count - 1, Math.max(0, Math.round(p)));
          if (next !== activeRef.current) {
            activeRef.current = next;
            setActiveIndex(next);
          }
        },
      });
    }, track);

    return () => ctx.revert();
  }, [count]);

  // Draw the active node's pipeline step by step.
  useEffect(() => {
    if (prefersReducedMotion() || !cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".amp__step",
        { opacity: 0, x: 14 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.09, ease: "power2.out" },
      );
    }, cardRef);
    return () => ctx.revert();
  }, [activeIndex]);

  // Toolkit proof links focus the corresponding project node.
  useEffect(() => {
    if (!focusProjectId) return;
    const index = editorialProjects.findIndex((project) => project.id === focusProjectId);
    if (index < 0) {
      onFocusConsumed();
      return;
    }
    setMobileOpenId(focusProjectId);
    const trigger = ScrollTrigger.getById("amp-scroll");
    if (trigger) {
      const top = trigger.start + (index / (count - 1)) * (trigger.end - trigger.start);
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      activeRef.current = index;
      setActiveIndex(index);
    }
    onFocusConsumed();
  }, [focusProjectId, count, onFocusConsumed]);

  const label = pick(loc("System architecture map", "Carte d'architecture système"));
  const focusLabel = pick(loc("Filter paths", "Filtrer les chemins"));

  return (
    <section id="projects" className="amp" aria-labelledby="architecture-title">
      <h2 id="architecture-title" className="sr-only">
        {label}
      </h2>

      {/* ------------------------ Desktop: camera over map ------------------------ */}
      <div ref={trackRef} className="amp__track">
        <div className="amp__stage">
          <div className="amp__top">
            <span className="amp__label">04 — {label}</span>
            <FilterBar active={filter} onChange={setFilter} label={focusLabel} />
          </div>

          <div ref={viewportRef} className="amp__viewport">
            <div ref={cameraRef} className="amp__camera">
              <svg className="amp__map" viewBox="0 0 1800 1100" width="1800" height="1100" role="img" aria-label={label}>
                <g>
                  {edges.map((edge, index) => {
                    const from = nodePositions[edge.from];
                    const to = nodePositions[edge.to];
                    const lit = !filter || (matchesFilter(editorialProjects[edge.from], filter) && matchesFilter(editorialProjects[edge.to], filter));
                    const dim = Boolean(filter) && !lit;
                    const d = `M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}`;
                    return (
                      <g key={`${edge.from}-${edge.to}-${index}`}>
                        <path className={`amp__edge ${lit ? "is-lit" : ""} ${dim ? "is-dim" : ""}`} d={d} />
                        <path className="amp__packet" d={d} />
                      </g>
                    );
                  })}
                </g>

                <g>
                  {editorialProjects.map((project, index) => {
                    const pos = nodePositions[index];
                    const isActive = index === activeIndex;
                    const dim = Boolean(filter) && !matchesFilter(project, filter);
                    const matched = Boolean(filter) && matchesFilter(project, filter);
                    const radius = isActive ? 52 : 34;
                    return (
                      <g
                        key={project.id}
                        className={`amp__node ${isActive ? "is-active" : ""} ${dim ? "is-dim" : ""} ${matched ? "is-matched" : ""}`}
                        transform={`translate(${pos.x} ${pos.y})`}
                        onClick={() => {
                          activeRef.current = index;
                          setActiveIndex(index);
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label={`${project.title} — ${nodeKind(project)}`}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            activeRef.current = index;
                            setActiveIndex(index);
                          }
                        }}
                      >
                        <circle className="amp__halo" r={radius} />
                        <circle className="amp__core" r={isActive ? 7 : 5} />
                        <text className="amp__node-index" x={0} y={radius + 22} textAnchor="middle">
                          {String(index + 1).padStart(2, "0")} · {nodeKind(project)}
                        </text>
                        <text className="amp__node-title" x={0} y={radius + 48} textAnchor="middle">
                          {project.title}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
          </div>

          <aside ref={cardRef} className="amp__card" key={`card-${activeProject.id}`}>
            <span className="amp__label">
              {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {nodeKind(activeProject)}
            </span>
            <h3 className="amp__card-title">{activeProject.title}</h3>
            <ProjectDetails project={activeProject} pick={pick} t={t} showPipeline />
          </aside>

          <div className="amp__progress" aria-hidden="true">
            <span className="amp__label">{String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <div className="amp__progress-track">
              <div className="amp__progress-fill" style={{ width: `${((activeIndex + 1) / count) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------ Mobile: vertical pipeline ------------------------ */}
      <div className="amp__mobile">
        <span className="amp__label">04 — {label}</span>
        <div className="mt-4">
          <FilterBar active={filter} onChange={setFilter} label={focusLabel} />
        </div>
        <p className="amp__mobile-lead">{pick(loc("Every project, one pipeline.", "Chaque projet, un pipeline."))}</p>

        <ol className="amp__mobile-list">
          {editorialProjects.map((project, index) => {
            const open = mobileOpenId === project.id;
            const dim = Boolean(filter) && !matchesFilter(project, filter);
            return (
              <li key={project.id} className={`amp__mnode ${dim ? "is-dim" : ""}`}>
                <button
                  type="button"
                  className="amp__mnode-head"
                  aria-expanded={open}
                  onClick={() => setMobileOpenId(open ? "" : project.id)}
                >
                  <span>
                    <span className="amp__label block">
                      {String(index + 1).padStart(2, "0")} · {nodeKind(project)}
                    </span>
                    <span className="amp__mnode-title">{project.title}</span>
                  </span>
                  <span className="amp__label">{open ? "−" : "+"}</span>
                </button>
                {open ? (
                  <div className="amp__mnode-body">
                    <ProjectDetails project={project} pick={pick} t={t} showPipeline />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
