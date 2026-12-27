import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projectVideo, type Project } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { ArrowUpRight, CloseIcon, GitHubIcon } from "./Icons";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

/** Video description player with a graceful placeholder until the MP4 is added. */
function VideoDescription({ src, cover, title }: { src: string; cover: string; title: string }) {
  const { t } = useI18n();
  const [missing, setMissing] = useState(false);

  useEffect(() => setMissing(false), [src]);

  return (
    <div className="mt-6">
      <h3 className="eyebrow text-accent-ink">{t.projects.video}</h3>
      {missing ? (
        <div className="mt-3 flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-bg-soft/70 px-6 text-center">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ff64b4]/50 text-xl text-[#ff9ad0]">
            ▶
          </span>
          <p className="mt-3 text-sm font-medium text-ink">{t.projects.videoPending}</p>
          <p className="mt-1 text-xs text-muted">{t.projects.videoPendingNote}</p>
        </div>
      ) : (
        <video
          key={src}
          src={src}
          poster={cover}
          controls
          playsInline
          preload="metadata"
          onError={() => setMissing(true)}
          aria-label={`${t.projects.video} — ${title}`}
          className="mt-3 aspect-video w-full rounded-xl border border-[#ff64b4]/35 bg-black object-contain"
        />
      )}
    </div>
  );
}

/**
 * Accessible project detail dialog rendered in a portal.
 * - Traps focus, closes on Escape / backdrop click, restores focus on close.
 * - Locks page scroll while open (with scrollbar-width compensation).
 */
export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { t, pick } = useI18n();
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const open = project !== null;

  // Scroll lock + focus management
  useEffect(() => {
    if (!open) return;

    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = panel.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
      target.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      lastFocusedRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  // Escape + focus trap
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.getClientRects().length > 0,
      );
      if (nodes.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {project ? (
        <motion.div
          key={project.id}
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
          initial={reduce ? { opacity: 0 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong thin-scroll relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-line shadow-2xl outline-none sm:max-h-[88dvh] sm:rounded-3xl"
          >
            <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-bg-soft">
              <img
                src={project.cover}
                alt=""
                width={1200}
                height={750}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f]/70 via-transparent to-transparent"
              />
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                aria-label={t.projects.close}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline-white sm:right-6 sm:top-6"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="eyebrow text-accent-ink">{pick(project.category)}</p>
              <h2
                id="project-modal-title"
                className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-[1.9rem] sm:leading-tight"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">{pick(project.summary)}</p>

              <VideoDescription
                src={project.video ?? projectVideo(project.id)}
                cover={project.cover}
                title={project.title}
              />

              {project.screenshots?.length ? (
                <div className="mt-7">
                  <h3 className="eyebrow text-accent-ink">{t.projects.screenshots}</h3>
                  <div className="mt-3 columns-1 gap-3 sm:columns-2 [&>*]:mb-3 [&>*]:break-inside-avoid">
                    {project.screenshots.map((shot) => (
                      <a
                        key={shot.src}
                        href={shot.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${pick(shot.alt)} (${t.projects.opensNewTab})`}
                        className="group block overflow-hidden rounded-xl border border-line bg-bg-soft transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink"
                      >
                        <img
                          src={shot.src}
                          alt={pick(shot.alt)}
                          loading="lazy"
                          decoding="async"
                          className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-7">
                <h3 className="eyebrow text-accent-ink">{t.projects.context}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{pick(project.context)}</p>
              </div>

              <div className="mt-7">
                <h3 className="eyebrow text-accent-ink">{t.projects.built}</h3>
                <ul className="mt-3 space-y-3">
                  {pick(project.built).map((item) => (
                    <li key={item} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-soft">
                      <span aria-hidden="true" className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <h3 className="eyebrow text-accent-ink">{t.projects.stack}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li key={tech} className="chip font-mono text-[11px]">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {project.links.repo || project.links.demo ? (
                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                  {project.links.repo ? (
                    <a
                      href={project.links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary !px-5 !py-2.5 text-[0.8rem]"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      {t.projects.viewRepo}
                      <span className="sr-only"> ({t.projects.opensNewTab})</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ) : null}
                  {project.links.demo ? (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost !px-5 !py-2.5 text-[0.8rem]"
                    >
                      {t.projects.demo}
                      <span className="sr-only"> ({t.projects.opensNewTab})</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
