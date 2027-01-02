import { useEffect, useRef } from "react";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";

function TrophyIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4h10v3a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5A1.5 1.5 0 0 0 3 7.5v0A2.5 2.5 0 0 0 5.5 10H7" />
      <path d="M17 6h2.5A1.5 1.5 0 0 1 21 7.5v0A2.5 2.5 0 0 1 18.5 10H17" />
      <path d="M10 12v3" />
      <path d="M14 12v3" />
      <path d="M8 20h8" />
      <path d="M9 15h6v2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-2Z" />
    </svg>
  );
}

export default function Hero() {
  const { t, pick } = useI18n();
  const heroRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const hero = heroRef.current;
    const name = nameRef.current;
    const portrait = portraitRef.current;
    if (!hero || !name || !portrait) return;

    const ctx = gsap.context(() => {
      // Entrance: portrait rises in softly.
      gsap.fromTo(
        portrait,
        { opacity: 0, yPercent: 6 },
        { opacity: 1, yPercent: 0, duration: 1.1, ease: "power3.out", delay: 0.1, clearProps: "opacity" },
      );
      gsap.fromTo(
        name,
        { opacity: 0 },
        { opacity: 1, duration: 1, ease: "power2.out" },
      );

      if (window.matchMedia("(max-width: 767px)").matches) return;

      const scroll = {
        trigger: hero,
        start: "top top",
        end: "+=85%",
        scrub: 0.6,
        pin: true,
        anticipatePin: 1,
      };

      gsap.fromTo(
        name,
        { scale: 1, yPercent: -50, color: "#b29aaa" },
        {
          scale: 0.72,
          yPercent: -42,
          color: "#2d1022",
          ease: "none",
          scrollTrigger: scroll,
        },
      );

      gsap.to(portrait, {
        yPercent: -4,
        scale: 0.97,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "+=85%", scrub: 0.6 },
      });

      if (cornersRef.current) {
        gsap.to(cornersRef.current, {
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "+=60%", scrub: 0.6 },
        });
      }
    }, hero);

    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={heroRef} className="ed-hero" aria-labelledby="hero-title">
      <div className="ed-hero__stage">
        <div ref={cornersRef} className="ed-hero__corners">
          <p className="ed-hero__quote ed-hero__corner ed-hero__corner--tl">
            {pick({ en: "\u201cFirst the data, then the story.\u201d", fr: "\u201cD'abord les donn\u00e9es, puis l'histoire.\u201d" })}
          </p>

          <a href="#projects" className="ed-hero__worklink ed-hero__corner ed-hero__corner--tr">
            <span>{pick({ en: "Work & Projects", fr: "Projets & r\u00e9alisations" })}</span>
            <span aria-hidden="true" className="ed-hero__workarrow">{"\u2198"}</span>
          </a>

          <div className="ed-hero__corner ed-hero__corner--bl">
            <p className="ed-hero__role">{pick({ en: "DATA ENGINEER", fr: "DATA ENGINEER" })}</p>
            <p className="ed-hero__location">{pick({ en: "Agadir \u00b7 Casablanca \u00b7 Open to relocation", fr: "Agadir \u00b7 Casablanca \u00b7 Ouverte \u00e0 la mobilit\u00e9" })}</p>
            <p className="ed-hero__availability"><span className="ed-hero__avail-dot" aria-hidden="true" />{pick({ en: "Available \u00b7 PFE 2027", fr: "Disponible \u00b7 PFE 2027" })}</p>
          </div>

          <div className="ed-hero__corner ed-hero__corner--br">
            <div className="ed-hero__prize">
              <TrophyIcon />
              <span className="ed-hero__prize-text">{"2\u00d7 1ST PRIZE"}</span>
            </div>
          </div>
        </div>

        <h1 id="hero-title" ref={nameRef} className="ed-hero__name">
          KENZA
        </h1>

        <div ref={portraitRef} className="ed-hero__portrait">
          <picture>
            <source srcSet="/images/kenza-cutout.webp" type="image/webp" />
            <img
              src="/images/kenza-cutout.png"
              alt={t.hero.portraitAlt}
              width={600}
              height={750}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
      </div>
    </section>
  );
}
