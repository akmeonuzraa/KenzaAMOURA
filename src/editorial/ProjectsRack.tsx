import { useEffect, useRef, useState } from "react";
import { editorialProjects, loc, type L, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { CloseIcon } from "../components/Icons";

type TabKey = "problem" | "role" | "architecture" | "stack" | "result";

interface ProjectsRackProps {
  activeProjectId: string | null;
  onSelectProject: (id: string | null) => void;
}

const tabLabels: Record<TabKey, L> = {
  problem: loc("Problem", "Problème"),
  role: loc("Role", "Rôle"),
  architecture: loc("Architecture", "Architecture"),
  stack: loc("Stack", "Stack"),
  result: loc("Result", "Résultat"),
};

function resultNote(project: Project): L | null {
  if (project.id === "elaramed") return loc(project.built.en[0], project.built.fr[0]);
  if (project.id === "smart-video-counter") return loc(project.built.en[3], project.built.fr[3]);
  return null;
}

export default function ProjectsRack({ activeProjectId, onSelectProject }: ProjectsRackProps) {
  const { t, pick } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const rackLedsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const bladesRef = useRef<(HTMLDivElement | null)[]>([]);
  const bladeLedsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [tab, setTab] = useState<TabKey>("problem");

  const activeProject = editorialProjects.find((project) => project.id === activeProjectId) ?? null;

  // Boot sequence -> blades slide out -> cards unfold, all scrubbed by scroll.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) return;
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      const leds = rackLedsRef.current.filter(Boolean) as HTMLSpanElement[];
      const blades = bladesRef.current.filter(Boolean) as HTMLDivElement[];
      const bladeLeds = bladeLedsRef.current.filter(Boolean) as HTMLSpanElement[];
      const cards = cardsRef.current.filter(Boolean) as HTMLButtonElement[];

      gsap.set(cards, { rotateX: -86, opacity: 0, y: -14 });
      gsap.set(leds, { backgroundColor: "#3b3039", boxShadow: "none" });
      gsap.set(bladeLeds, { backgroundColor: "#372e37", boxShadow: "none" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
        },
      });

      // 1. Power on the rack status LEDs.
      leds.forEach((led, index) => {
        tl.to(
          led,
          {
            backgroundColor: "#d17cb0",
            boxShadow: "0 0 0.55rem 0.1rem rgba(209, 124, 176, 0.65)",
            duration: 0.15,
          },
          index * 0.12,
        );
      });

      // 2. Slide each server blade out, light its LED, and unfold its project card.
      cards.forEach((card, index) => {
        const blade = blades[index];
        const bladeLed = bladeLeds[index];
        const at = 0.6 + index * 0.55;

        if (blade) {
          tl.to(blade, { x: 20, rotateY: -10, duration: 0.35, ease: "power2.out" }, at);
        }
        if (bladeLed) {
          tl.to(
            bladeLed,
            {
              backgroundColor: "#d17cb0",
              boxShadow: "0 0 0.45rem 0.08rem rgba(209, 124, 176, 0.7)",
              duration: 0.2,
            },
            at + 0.1,
          );
        }
        tl.to(
          card,
          { rotateX: 0, opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
          at + 0.15,
        );
      });
    }, track);

    return () => ctx.revert();
  }, []);

  // Escape closes the dossier panel and restores focus to the originating card.
  useEffect(() => {
    if (!activeProjectId) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSelectProject(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeProjectId, onSelectProject]);

  const openProject = (id: string) => {
    setTab("problem");
    onSelectProject(id);
  };

  return (
    <section id="projects" className="ed-section !border-b-0 !px-0" aria-labelledby="projects-title">
      <div className="px-[clamp(1.25rem,3vw,3rem)]">
        <div className="ed-section__head">
          <h2 id="projects-title" className="ed-label">
            {pick(loc("04 — Projects", "04 — Projets"))}
          </h2>
        </div>
      </div>

      <div ref={trackRef} className="ed-projects__track">
        <div className="ed-projects__stage px-[clamp(1.25rem,3vw,3rem)]">
          <div className="ed-projects__bar">
            <span className="ed-label">{t.projects.title}</span>
            <span className="ed-label">{pick(loc("Scroll to boot · click a card", "Défiler pour démarrer · cliquer une carte"))}</span>
          </div>

          <div className="ed-rack-scene">
            <div className="ed-rack" role="img" aria-label={pick(loc("Server rack booting", "Baie de serveurs en démarrage"))}>
              <div className="ed-rack__header">
                <span>KENZA // RACK-01</span>
                <div className="ed-rack__leds" aria-hidden="true">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      ref={(node) => {
                        rackLedsRef.current[index] = node;
                      }}
                      className="ed-led is-on"
                    />
                  ))}
                </div>
              </div>

              <div className="ed-rack__blades" aria-hidden="true">
                {editorialProjects.map((project, index) => (
                  <div
                    key={project.id}
                    ref={(node) => {
                      bladesRef.current[index] = node;
                    }}
                    className="ed-blade"
                  >
                    <span className="ed-blade__slot">{String(index + 1).padStart(2, "0")}</span>
                    <span className="ed-blade__name">{project.title}</span>
                    <span className="ed-blade__vents">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    <span
                      ref={(node) => {
                        bladeLedsRef.current[index] = node;
                      }}
                      className="ed-blade__led is-on"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="ed-cards">
            {editorialProjects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                ref={(node) => {
                  cardsRef.current[index] = node;
                }}
                onClick={() => openProject(project.id)}
                className="ed-card"
                aria-label={`${project.title} — ${t.projects.viewDetails}`}
              >
                <div className="ed-card__top">
                  <span className="ed-label">{String(index + 1).padStart(2, "0")}</span>
                  <span className="ed-label">↗</span>
                </div>
                <h3 className="ed-serif ed-card__title">{project.title}</h3>
                <p className="ed-card__summary">{pick(project.summary)}</p>
                <div className="ed-card__tags">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="ed-card__tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeProject ? (
        <>
          <button
            type="button"
            className="ed-drawer-backdrop"
            aria-label={t.projects.close}
            onClick={() => onSelectProject(null)}
          />
          <aside className="ed-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <div className="ed-drawer__head">
              <div>
                <span className="ed-label">{pick(activeProject.category)}</span>
                <h3 id="drawer-title" className="ed-serif ed-drawer__title">
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                className="ed-drawer__close"
                onClick={() => onSelectProject(null)}
                autoFocus
              >
                <CloseIcon className="h-3.5 w-3.5 inline-block align-middle mr-1" />
                {t.projects.close}
              </button>
            </div>

            <div className="ed-drawer__tabs" role="tablist" aria-label={activeProject.title}>
              {(Object.keys(tabLabels) as TabKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  className="ed-drawer__tab"
                  onClick={() => setTab(key)}
                >
                  {pick(tabLabels[key])}
                </button>
              ))}
            </div>

            <div className="ed-drawer__body" role="tabpanel">
              {tab === "problem" ? <p>{pick(activeProject.summary)}</p> : null}

              {tab === "role" ? <p>{pick(activeProject.context)}</p> : null}

              {tab === "architecture" ? (
                <ul>
                  {pick(activeProject.built).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : null}

              {tab === "stack" ? (
                activeProject.stack.length > 0 ? (
                  <div className="ed-drawer__stack">
                    {activeProject.stack.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                ) : (
                  <p>{pick(activeProject.summary)}</p>
                )
              ) : null}

              {tab === "result" ? (
                <>
                  {resultNote(activeProject) ? <p>{pick(resultNote(activeProject)!)}</p> : null}
                  <div className="ed-drawer__links">
                    {activeProject.links.repo ? (
                      <a href={activeProject.links.repo} target="_blank" rel="noreferrer">
                        {t.projects.repo} ↗
                      </a>
                    ) : null}
                    {activeProject.links.demo ? (
                      <a href={activeProject.links.demo} target="_blank" rel="noreferrer">
                        {t.projects.demo} ↗
                      </a>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          </aside>
        </>
      ) : null}
    </section>
  );
}
