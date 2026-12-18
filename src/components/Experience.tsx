import { experience } from "../lib/content";
import { useI18n } from "../lib/i18n";
import Reveal from "./Reveal";
import Section from "./Section";

export default function Experience() {
  const { t, pick } = useI18n();

  return (
    <Section id="experience" index="03" eyebrow={t.experience.eyebrow} title={t.experience.title} intro={t.experience.intro}>
      <ol className="relative space-y-6 border-l border-line pl-6 sm:pl-8">
        {experience.map((job, index) => (
          <li key={job.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[30px] top-7 h-3 w-3 rounded-full bg-accent ring-4 ring-bg sm:-left-[38px]"
            />
            <Reveal delay={index * 0.08}>
              <article className="glass card-lift rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="chip border-accent/30 bg-accent/10 font-mono text-[11px] tracking-wide text-accent-ink">
                    {job.period}
                  </span>
                  <span className="font-mono text-[11px] text-muted">{pick(job.location)}</span>
                </div>

                <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                  {pick(job.role)}
                </h3>
                <p className="mt-1 text-sm font-medium text-accent-ink sm:text-base">
                  {job.company}
                  {job.companyNote ? <span className="text-muted"> · {job.companyNote}</span> : null}
                </p>

                <ul className="mt-5 space-y-3">
                  {pick(job.bullets).map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-soft">
                      <span aria-hidden="true" className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-line pt-5">
                  <p className="eyebrow text-muted">{t.experience.stack}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {job.tech.map((tech) => (
                      <li key={tech} className="chip font-mono text-[11px]">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
