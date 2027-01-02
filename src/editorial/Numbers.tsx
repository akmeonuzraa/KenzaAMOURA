import { useEffect, useRef, useState } from "react";
import { editorialStats, loc, socials, type L } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useGitHub } from "../lib/github";
import { useEditorialReveal } from "./reveal";

export default function Numbers() {
  const { pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const [enabled, setEnabled] = useState(false);
  const { data, status } = useGitHub(enabled);
  useEditorialReveal(sectionRef);

  // Only request live GitHub data when this section is close to the viewport.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || enabled) return;
    if (typeof IntersectionObserver === "undefined") {
      setEnabled(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEnabled(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled]);

  const contributions = data?.contributions?.total;
  const fourth: { value: string; label: L; href?: string } = {
    value: status === "success" && typeof contributions === "number" ? contributions.toLocaleString("en-US") : "↗",
    label: loc("GitHub contributions · 12 months", "Contributions GitHub · 12 mois"),
    href: socials.github,
  };

  const stats: { value: string; label: L; href?: string }[] = [...editorialStats, fourth];

  return (
    <section id="numbers" ref={sectionRef} className="ed-section" aria-labelledby="numbers-title">
      <div className="ed-section__head">
        <span className="ed-label">01 — {pick(loc("Numbers", "Chiffres"))}</span>
      </div>

      <h2 id="numbers-title" className="ed-serif ed-numbers__headline ed-reveal">
        {pick(loc("Real work, in numbers.", "Du travail concret, en chiffres."))}
      </h2>

      <div className="ed-numbers__grid">
        {stats.map((stat) => (
          <div key={stat.label.en} className="ed-stat ed-reveal">
            <p className="ed-serif ed-stat__value">{stat.value}</p>
            {stat.href ? (
              <a
                href={stat.href}
                target="_blank"
                rel="noreferrer"
                className="ed-label ed-stat__label block hover:underline"
              >
                {pick(stat.label)}
              </a>
            ) : (
              <p className="ed-label ed-stat__label">{pick(stat.label)}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
