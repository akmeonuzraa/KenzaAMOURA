import { useCallback, useState } from "react";
import { otherRepos, projects, socials, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { GitHubIcon, RepoIcon } from "./Icons";
import MarqueeScroller from "./MarqueeScroller";
import ProjectModal from "./ProjectModal";
import Reveal from "./Reveal";
import Section from "./Section";

export default function Projects() {
  const { t, pick } = useI18n();
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <Section
      id="projects"
      index="02"
      eyebrow={t.projects.eyebrow}
      title={t.projects.title}
      intro={t.projects.intro}
      className="overflow-x-clip"
    >
      {/* Full-bleed looping marquee: auto-scrolls and responds to wheel / touchpad */}
      <MarqueeScroller
        className="projects-marquee relative left-1/2 w-screen -translate-x-1/2"
        trackClassName="projects-track"
        cycleSeconds={30}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 gap-5 pr-5" aria-hidden={half === 1 || undefined}>
            {projects.map((project) => {
              const duplicate = half === 1;
              return (
                <article
                  key={project.id}
                  className="relative flex w-[75vw] max-w-[300px] shrink-0 flex-col sm:w-[280px] sm:max-w-none lg:w-[300px]"
                >
                  {/* Preview */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-bg-soft">
                    <img
                      src={project.cover}
                      alt=""
                      width={1280}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Caption */}
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold leading-snug tracking-[-0.01em] text-ink">
                        <button
                          type="button"
                          onClick={() => setSelected(project)}
                          tabIndex={duplicate ? -1 : undefined}
                          aria-haspopup="dialog"
                          aria-label={`${project.title} -- ${t.projects.viewDetails}`}
                          className="text-left after:absolute after:inset-0 after:z-10 after:rounded-xl after:content-[''] focus-visible:text-accent-ink focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent-ink"
                        >
                          {project.title}
                        </button>
                      </h3>
                      <p className="eyebrow mt-1.5 text-[10px] text-muted">{pick(project.category)}</p>
                    </div>

                    {project.links.repo && (
                      <a
                        href={project.links.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={duplicate ? -1 : undefined}
                        aria-label={`${t.projects.viewRepo} -- ${project.title} (${t.projects.opensNewTab})`}
                        className="relative z-20 mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted"
                      >
                        <GitHubIcon className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ))}
      </MarqueeScroller>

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
    </Section>
  );
}
