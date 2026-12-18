import { certifications, education } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { TrophyIcon } from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";

export default function Education() {
  const { t, pick } = useI18n();

  return (
    <Section
      id="education"
      index="06"
      eyebrow={t.education.eyebrow}
      title={t.education.title}
      intro={t.education.intro}
    >
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
        {/* Education */}
        <div>
          <h3 className="eyebrow flex items-center gap-3 text-accent-ink">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            {t.education.educationLabel}
          </h3>
          <ol className="mt-5 space-y-4">
            {education.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={index * 0.06}>
                  <article className="glass card-lift rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="chip border-accent/30 bg-accent/10 font-mono text-[11px] tracking-wide text-accent-ink">
                        {item.period}
                      </span>
                      <span aria-hidden="true" className="font-mono text-[10px] tracking-[0.2em] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-lg">
                      {pick(item.degree)}
                    </h4>
                    {item.school ? <p className="mt-1.5 text-sm text-muted">{item.school}</p> : null}
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Certifications */}
        <div>
          <h3 className="eyebrow flex items-center gap-3 text-accent-ink">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            {t.education.certLabel}
          </h3>
          <Reveal delay={0.08}>
            <ol className="glass mt-5 divide-y divide-line overflow-hidden rounded-2xl">
              {certifications.map((cert, index) => (
                <li key={cert.name} className="flex items-start gap-4 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-2 text-accent-ink">
                    <TrophyIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.95rem] font-medium leading-snug text-ink">{cert.name}</p>
                    {cert.provider ? (
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{cert.provider}</p>
                    ) : null}
                  </div>
                  <span aria-hidden="true" className="pt-1 font-mono text-[10px] tracking-[0.16em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
