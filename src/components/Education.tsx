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
      index="03"
      eyebrow={t.education.eyebrow}
      title={t.education.title}
      intro={t.education.intro}
    >
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        {/* Education */}
        <div>
          <h3 className="eyebrow flex items-center gap-3 text-accent-ink">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            {t.education.educationLabel}
          </h3>
          <ol className="mt-3 space-y-2">
            {education.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={index * 0.06}>
                  <article className="glass card-lift rounded-2xl p-3 sm:p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="chip border-accent/30 bg-accent/10 font-mono text-[9px] tracking-wide text-accent-ink">
                        {item.period}
                      </span>
                      <span aria-hidden="true" className="font-mono text-[9px] tracking-[0.2em] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4 className="mt-2.5 text-[13px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-sm">
                      {pick(item.degree)}
                    </h4>
                    {item.school ? <p className="mt-0.5 text-xs text-muted">{item.school}</p> : null}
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
            <ol className="glass mt-3 divide-y divide-line overflow-hidden rounded-2xl">
              {certifications.map((cert, index) => (
                <li key={cert.name} className="flex items-start gap-3 p-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-2 text-accent-ink">
                    <TrophyIcon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-ink">{cert.name}</p>
                    {cert.provider ? (
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{cert.provider}</p>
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
