import { whatCards } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { DatabaseIcon, SparklesIcon, TerminalIcon } from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";

const icons = {
  data: DatabaseIcon,
  genai: SparklesIcon,
  software: TerminalIcon,
} as const;

export default function WhatIDo() {
  const { t, pick } = useI18n();

  return (
    <Section id="what-i-do" index="01" eyebrow={t.what.eyebrow} title={t.what.title}>
      <Reveal>
        <p className="max-w-4xl text-2xl font-medium leading-snug tracking-[-0.025em] text-ink sm:text-3xl lg:text-[2.1rem]">
          {t.what.lead} <span className="text-muted">{t.what.em}</span>
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3">
        {whatCards.map((card, index) => {
          const Icon = icons[card.id];
          return (
            <Reveal key={card.id} delay={index * 0.08} className="h-full">
              <article className="glass card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-accent/15 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-panel-2 text-accent-ink">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span aria-hidden="true" className="font-mono text-[11px] tracking-[0.2em] text-muted">
                    {card.no}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em] text-ink">{pick(card.title)}</h3>
                <p className="mt-2.5 flex-1 text-[0.95rem] leading-relaxed text-muted">{pick(card.body)}</p>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {pick(card.tags).map((tag) => (
                    <li key={tag} className="chip">
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
