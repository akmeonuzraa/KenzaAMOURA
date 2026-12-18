import { useI18n } from "../lib/i18n";

/**
 * Infinite marquee strip under the hero.
 * Two identical halves + translateX(-50%) give a seamless loop.
 */
export default function Marquee() {
  const { t } = useI18n();
  const items = t.marquee.items;
  // Repeat inside each half so a single half is always wider than the viewport.
  const repeated = [...items, ...items, ...items];

  return (
    <div className="marquee relative border-y border-line bg-bg-soft/50 py-4" role="region" aria-label={t.marquee.label}>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {repeated.map((item, index) => (
              <span key={`${half}-${index}`} className="flex items-center">
                <span className="px-6 font-mono text-[11px] uppercase tracking-[0.28em] text-ink-soft sm:text-xs">
                  {item}
                </span>
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-accent" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">{items.join(" · ")}</span>
    </div>
  );
}
