import { experience } from "../lib/content";
import { useI18n } from "../lib/i18n";
import Reveal from "./Reveal";
import Section from "./Section";
import ZoomImage from "./ZoomImage";

export default function Experience() {
  const { t, pick } = useI18n();

  return (
    <Section id="experience" index="03" eyebrow={t.experience.eyebrow} title={t.experience.title} intro={t.experience.intro}>
      <ol className="relative space-y-4 border-l border-line pl-6 sm:pl-8">
        {experience.map((job, index) => (
          <li key={job.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[30px] top-7 h-3 w-3 rounded-full bg-accent ring-4 ring-bg sm:-left-[38px]"
            />
            <Reveal delay={index * 0.08}>
              <article className="glass card-lift rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="chip border-accent/30 bg-accent/10 font-mono text-[11px] tracking-wide text-accent-ink">
                    {job.period}
                  </span>
                  <span className="font-mono text-[11px] text-muted">{pick(job.location)}</span>
                </div>

                <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-ink sm:text-xl">
                  {pick(job.role)}
                </h3>
                <p className="mt-1 text-[13px] font-medium text-accent-ink sm:text-sm">
                  {job.company}
                  {job.companyNote ? <span className="text-muted"> · {job.companyNote}</span> : null}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {pick(job.bullets).map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[13.5px] leading-relaxed text-ink-soft">
                      <span aria-hidden="true" className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {job.photos && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {job.photos.map((photo) => (
                      <li key={photo.src}>
                        <ZoomImage
                          src={photo.src}
                          alt={pick(photo.alt)}
                          width={224}
                          height={160}
                          className="h-16 w-24 cursor-default select-none rounded-lg border border-line object-cover [-webkit-user-drag:none] sm:h-20 sm:w-28"
                        />
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5 border-t border-line pt-4">
                  <p className="eyebrow text-muted">{t.experience.stack}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {job.tech.map((tech) => (
                      <li key={tech} className="chip font-mono text-[10px]">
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
