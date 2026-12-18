import { quickFacts } from "../lib/content";
import { useI18n } from "../lib/i18n";
import Reveal from "./Reveal";
import Section from "./Section";

type FactKey = "location" | "languages" | "interests" | "activities" | "aka";

export default function About() {
  const { t, pick } = useI18n();

  return (
    <Section id="about" index="07" eyebrow={t.about.eyebrow} title={t.about.title} intro={t.about.intro}>
      <div className="grid items-start gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        {/* Bio */}
        <div>
          {t.about.paragraphs.map((paragraph, index) => (
            <Reveal key={paragraph.slice(0, 24)} delay={index * 0.05}>
              <p
                className={
                  index === 0
                    ? "text-lg leading-relaxed text-ink-soft sm:text-xl sm:leading-relaxed"
                    : "mt-5 text-base leading-relaxed text-muted sm:text-[1.02rem]"
                }
              >
                {paragraph}
              </p>
            </Reveal>
          ))}

          <Reveal delay={0.12}>
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent/10 px-4 py-3.5">
              <span aria-hidden="true" className="mt-0.5 font-mono text-sm text-accent-ink">
                ★
              </span>
              <p className="text-sm leading-relaxed text-ink-soft">{pick(quickFacts[quickFacts.length - 1].value)}</p>
            </div>
          </Reveal>
        </div>

        {/* Quick facts as a JSON terminal card */}
        <Reveal delay={0.1}>
          <div className="glass overflow-hidden rounded-2xl shadow-[var(--shadow)]">
            <div className="flex items-center gap-1.5 border-b border-line bg-panel-2 px-4 py-3">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
              <span className="ml-3 truncate font-mono text-[11px] text-muted">~/kenza/{t.about.fileLabel}</span>
              <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:inline">
                {t.about.factsTitle}
              </span>
            </div>

            <div className="p-5 font-mono text-[12.5px] leading-relaxed sm:p-6 sm:text-[13px]">
              <p aria-hidden="true" className="text-muted">
                {"{"}
              </p>
              <dl className="space-y-3 pl-4 sm:pl-5">
                {quickFacts.map((fact, index) => (
                  <div key={fact.key}>
                    <dt className="inline text-accent-ink">
                      &quot;{t.about[fact.key as FactKey]}&quot;<span className="text-muted">: </span>
                    </dt>
                    <dd className="inline break-words text-ink-soft">
                      &quot;{pick(fact.value)}&quot;
                      <span className="text-muted">{index < quickFacts.length - 1 ? "," : ""}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p aria-hidden="true" className="text-muted">
                {"}"}
              </p>
              <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-[11px] text-muted">
                <span aria-hidden="true" className="text-accent-ink">
                  $
                </span>
                whoami
                <span aria-hidden="true" className="inline-block h-3.5 w-1.5 animate-pulse bg-accent-ink" />
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
