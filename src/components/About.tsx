import { motion, useReducedMotion, type MotionProps } from "framer-motion";
import { moments, quickFacts } from "../lib/content";
import { useI18n } from "../lib/i18n";
import MarqueeScroller from "./MarqueeScroller";
import Reveal from "./Reveal";
import Section from "./Section";
import ZoomImage from "./ZoomImage";

type FactKey = "location" | "languages" | "interests" | "activities" | "aka";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function About() {
  const { t, pick } = useI18n();
  const reduce = useReducedMotion();

  return (
    <Section id="about" index="04" eyebrow={t.about.eyebrow} title={t.about.title} intro={t.about.intro}>
      <div className="grid items-start gap-7 lg:grid-cols-[1.02fr_0.98fr] lg:gap-9">
        {/* Bio */}
        <div className="min-w-0">
          {t.about.paragraphs.map((paragraph, index) => (
            <Reveal key={paragraph.slice(0, 24)} delay={index * 0.05}>
              <p
                className={
                  index === 0
                    ? "text-[13px] leading-relaxed text-ink-soft sm:text-sm sm:leading-relaxed"
                    : "mt-3 text-xs leading-relaxed text-muted sm:text-[13px]"
                }
              >
                {paragraph}
              </p>
            </Reveal>
          ))}

          <Reveal delay={0.12}>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent/10 px-4 py-3">
              <span aria-hidden="true" className="mt-0.5 font-mono text-sm text-accent-ink">
                ★
              </span>
              <p className="text-[12px] leading-relaxed text-ink-soft">{pick(quickFacts[quickFacts.length - 1].value)}</p>
            </div>
          </Reveal>
        </div>

        {/* Quick facts as a JSON terminal card, with the photo band underneath */}
        <div className="min-w-0">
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

            <div className="p-3.5 font-mono text-[11px] leading-relaxed sm:p-4 sm:text-[11.5px]">
              <p aria-hidden="true" className="text-muted">
                {"{"}
              </p>
              <dl className="space-y-2 pl-4 sm:pl-5">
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
              <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[11px] text-muted">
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
      </div>

      {/* Looping photo band: moments, hobbies & milestones */}
      <Reveal delay={0.16}>
        <MarqueeScroller
          className="moments-marquee mt-5 pt-4"
          trackClassName="moments-track"
          cycleSeconds={30}
        >
          {[0, 1].map((half) => (
            <ul key={half} className="flex shrink-0 gap-3 pr-3" aria-hidden={half === 1 || undefined}>
              {moments.map((moment, index) => {
                const enterProps: MotionProps = reduce
                  ? {}
                  : {
                      initial: { opacity: 0, scale: 0.9, clipPath: "inset(8% 8% 8% 8% round 8px)" },
                      whileInView: { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 8px)" },
                      viewport: { once: true, amount: 0.5 },
                      transition: { duration: 0.7, delay: Math.min(index * 0.07, 0.42), ease: EASE },
                    };
                return (
                  <li key={moment.src} className="shrink-0">
                    <motion.figure className="group w-20 sm:w-24" {...enterProps}>
                      <div className="overflow-hidden rounded-lg">
                        <ZoomImage
                          src={moment.src}
                          alt={pick(moment.caption)}
                          caption={pick(moment.caption)}
                          width={192}
                          height={192}
                          zoom={false}
                          className="relative aspect-square w-full cursor-default select-none rounded-lg border border-line object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07] [-webkit-user-drag:none]"
                        />
                      </div>
                      <figcaption className="mt-1.5 font-mono text-[9px] uppercase leading-snug tracking-[0.12em] text-muted transition-colors duration-300 group-hover:text-ink">
                        {pick(moment.caption)}
                      </figcaption>
                    </motion.figure>
                  </li>
                );
              })}
            </ul>
          ))}
        </MarqueeScroller>
      </Reveal>
    </Section>
  );
}
