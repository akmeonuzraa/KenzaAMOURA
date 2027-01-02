import { useEffect, useRef } from "react";
import { education, experience, loc } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useEditorialReveal } from "./reveal";

interface Row {
  year: string;
  period: string;
  title: string;
  org: string;
  kind: string;
  details?: string[];
}

export default function Timeline() {
  const { pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  useEditorialReveal(sectionRef);

  const rows: Row[] = [
    {
      year: "2027",
      period: education[0].period,
      title: pick(education[0].degree),
      org: education[0].school,
      kind: pick(loc("Studies", "Études")),
    },
    {
      year: "2026",
      period: experience[0].period,
      title: pick(experience[0].role),
      org: `${experience[0].company} · ${experience[0].companyNote ?? ""} · ${pick(experience[0].location)}`,
      kind: pick(loc("Experience", "Expérience")),
      details: pick(experience[0].bullets),
    },
    {
      year: "2025",
      period: experience[1].period,
      title: pick(experience[1].role),
      org: `${experience[1].company} · ${pick(experience[1].location)}`,
      kind: pick(loc("Experience", "Expérience")),
      details: pick(experience[1].bullets),
    },
    {
      year: "2024",
      period: education[1].period,
      title: pick(education[1].degree),
      org: education[1].school,
      kind: pick(loc("Studies", "Études")),
    },
    {
      year: "2021",
      period: education[2].period,
      title: pick(education[2].degree),
      org: education[2].school,
      kind: pick(loc("Studies", "Études")),
    },
  ];

  const yearRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const onYearRef = (index: number) => (node: HTMLSpanElement | null) => {
    yearRefs.current[index] = node;
  };

  // Years darken as they enter the viewport.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      yearRefs.current.forEach((node) => {
        if (!node) return;
        gsap.fromTo(
          node,
          { color: "#ad94a2" },
          {
            color: "#2d1022",
            ease: "none",
            scrollTrigger: { trigger: node, start: "top 85%", end: "top 35%", scrub: 0.5 },
          },
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="timeline" ref={sectionRef} className="ed-section" aria-labelledby="timeline-title">
      <div className="ed-section__head">
        <h2 id="timeline-title" className="ed-label">
          {pick(loc("02 — Timeline", "02 — Parcours"))}
        </h2>
      </div>

      <ul className="ed-timeline__list">
        {rows.map((row, index) => (
          <li key={`${row.year}-${row.title}`} className="ed-timeline__item ed-reveal">
            <span ref={onYearRef(index)} className="ed-serif ed-timeline__year" aria-hidden="true">
              {row.year}
            </span>
            <div>
              <div className="flex items-center gap-3">
                <span className="ed-label">{row.kind}</span>
                <span className="ed-label">·</span>
                <span className="ed-label">{row.period}</span>
              </div>
              <h3 className="ed-serif ed-timeline__title mt-3">{row.title}</h3>
              {row.org ? <p className="ed-timeline__org">{row.org}</p> : null}
              {row.details ? (
                <ul className="ed-timeline__details">
                  {row.details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
