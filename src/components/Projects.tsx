import { useCallback, useState } from "react";
import { otherRepos, projects, socials, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { ArrowUpRight, GitHubIcon, RepoIcon } from "./Icons";
import ProjectModal from "./ProjectModal";
import Reveal from "./Reveal";
import Section from "./Section";

export default function Projects() {
  const { t, pick } = useI18n();
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <Section id="projects" index="04" eyebrow={t.projects.eyebrow} title={t.projects.title} intro={t.projects.intro}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <Reveal key={project.id} delay={(index % 3) * 0.07} className="h-full">
            <article className="glass card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl">
              {/* Cover */}
              <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-bg-soft">
                <img
                  src={project.cover}
                  alt=""
                  width={1200}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-40"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-white/90 backdrop-blur"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Body — the title button stretches over the whole card */}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="eyebrow text-[10px] text-accent-ink">{pick(project.category)}</p>
                <h3 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    aria-haspopup="dialog"
                    aria-label={`${project.title} — ${t.projects.viewDetails}`}
                    className="text-left transition-colors after:absolute after:inset-0 after:z-10 after:rounded-2xl after:content-[''] focus-visible:text-accent-ink focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent-ink group-hover:text-accent-ink"
                  >
                    {project.title}
                  </button>
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{pick(project.summary)}</p>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-line bg-panel-2 px-2.5 py-1 font-mono text-[10.5px] text-ink-soft">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer — sits above the stretched link */}
              <div className="relative z-20 mt-auto flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
                {project.links.repo ? (
                  <a
                    href={project.links.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.projects.viewRepo} — ${project.title} (${t.projects.opensNewTab})`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-accent-ink"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    {t.projects.repo}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/80">
                    {project.stack[0]}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink transition-all group-hover:gap-1.5"
                >
                  {t.projects.details}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {/* Smaller repos */}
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
                  href={socials.github}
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

      <ProjectModal project={selected} onClose={closeModal} />
    </Section>
  );
}
