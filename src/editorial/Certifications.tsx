import { useEffect, useRef, useState } from "react";
import { certifications, loc } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useEditorialReveal } from "./reveal";

export default function Certifications() {
  const { pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(false);
  useEditorialReveal(sectionRef);

  useEffect(() => {
    const check = () => setCompact(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !fanRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fanRef.current,
        { y: 34, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: fanRef.current, start: "top 85%", once: true },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const total = certifications.length;
  const step = (delta: number) => setActive((current) => (current + delta + total) % total);

  return (
    <section id="certifications" ref={sectionRef} className="ed-section" aria-labelledby="certifications-title">
      <div className="ed-section__head">
        <span className="ed-label">05 — {pick(loc("Certifications", "Certifications"))}</span>
      </div>

      <h2 id="certifications-title" className="ed-serif ed-numbers__headline ed-reveal">
        {pick(loc("10+ courses. Filed in order.", "10+ cours. Classés dans l'ordre."))}
      </h2>

      <div className="ed-passes__controls flex items-center justify-between gap-4 mb-4">
        <span className="ed-label">
          {pick(loc("Boarding passes · select to bring forward", "Cartes d'embarquement · sélectionner pour avancer"))}
        </span>
        <div className="flex items-center gap-3">
          <button type="button" className="ed-drawer__close" onClick={() => step(-1)} aria-label="Previous course">
            ←
          </button>
          <span className="ed-label">{`${String(active + 1).padStart(2, "0")} / ${total}`}</span>
          <button type="button" className="ed-drawer__close" onClick={() => step(1)} aria-label="Next course">
            →
          </button>
        </div>
      </div>

      <div ref={fanRef} className="ed-passes">
        {certifications.map((cert, index) => {
          // Shortest signed circular distance keeps the fan visually centred on the active pass.
          let offset = index - active;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;
          const spread = compact ? 1.6 : 3.1;
          const depth = total - Math.abs(offset);
          const rotate = Math.max(-24, Math.min(24, offset * spread));
          const translateX = Math.max(-220, Math.min(220, offset * (compact ? 15 : 26)));
          const translateY = Math.abs(offset) * (compact ? 4 : 6);
          const isActive = offset === 0;

          return (
            <button
              key={`${cert.name}-${index}`}
              type="button"
              className="ed-pass"
              onClick={() => setActive(index)}
              aria-label={`${cert.name}${cert.provider ? ` — ${cert.provider}` : ""}`}
              aria-current={isActive ? "true" : undefined}
              style={{
                zIndex: depth,
                transform: `translate(-50%, -50%) translate(${translateX}px, ${translateY}px) rotate(${rotate}deg)`,
                opacity: Math.max(0.5, 1 - Math.abs(offset) * 0.045),
              }}
            >
              <div className="ed-pass__head">
                <span className="ed-label">Course pass · {String(index + 1).padStart(2, "0")}</span>
                <span className="ed-label">KAM →</span>
              </div>

              <h3 className="ed-pass__title">{cert.name}</h3>
              <p className="ed-pass__provider">{cert.provider ?? "Course"}</p>

              <div className="ed-pass__rule" />

              <div className="ed-pass__foot">
                <span className="ed-label">Kenza Amoura</span>
                <span className="ed-pass__barcode" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
