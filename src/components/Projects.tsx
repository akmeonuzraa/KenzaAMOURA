import { useCallback, useState } from "react";
import { otherRepos, projects, socials, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { GitHubIcon, RepoIcon } from "./Icons";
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
    >
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-2">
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

      <ProjectModal project={selected} onClose={closeModal} />
    </Section>
  );
}
