import { focusAreas, position, previousRoles } from "../lib/content";
import { useI18n } from "../lib/i18n";
import Reveal from "./Reveal";
import Section from "./Section";

/**
 * Three-column snapshot, inspired by the reference layout:
 * Position (who I am right now) · Focus (topics) · Previous (past internships).
 */
export default function PositionFocus() {
  const { t, pick } = useI18n();

  return (
    <Section
      id="position"
      index="02"
      eyebrow={t.position.eyebrow}
      title={t.position.title}
      intro={t.position.intro}
    >
      <Reveal>
        <div className="glass relative overflow-hidden rounded-3xl">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
          />

          <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
            {/* Position */}
            <div className="p-6 sm:p-8">
              <h3 className="eyebrow text-accent-ink">{t.position.eyebrow}</h3>
              <p className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink">{pick(position.role)}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{pick(position.program)}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{position.school}</p>
              <p className="mt-1 font-mono text-xs text-muted">{position.period}</p>

              <p className="mt-5 inline-flex items-start gap-2.5 rounded-xl border border-accent/30 bg-accent/10 px-3.5 py-2.5 text-sm leading-snug text-ink-soft">
                <span className="pulse-dot mt-1.5" aria-hidden="true" />
                <span>{pick(position.status)}</span>
              </p>
            </div>

            {/* Focus */}
            <div className="p-6 sm:p-8">
              <h3 className="eyebrow text-accent-ink">{t.position.focus}</h3>
              <ul className="mt-5 space-y-3.5">
                {focusAreas.map((area) => (
                  <li key={area.en} className="flex items-center gap-3 text-[0.98rem] font-medium text-ink-soft">
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                    {pick(area)}
                  </li>
                ))}
              </ul>
            </div>

            {/* Previous */}
            <div className="p-6 sm:p-8">
              <h3 className="eyebrow text-accent-ink">{t.position.previous}</h3>
              <ul className="mt-5 space-y-4">
                {previousRoles.map((item) => (
                  <li key={item.company} className="border-l-2 border-line pl-4">
                    <p className="text-sm font-medium text-ink-soft">{pick(item.role)}</p>
                    <p className="mt-0.5 text-sm text-ink">{item.company}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted">{pick(item.location)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
