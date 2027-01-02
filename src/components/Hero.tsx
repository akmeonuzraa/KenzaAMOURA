import { useEffect, useRef } from "react";
import { profile } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";

export default function Hero() {
  const { t, pick } = useI18n();
  const heroRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const hero = heroRef.current;
    const name = nameRef.current;
    const portrait = portraitRef.current;
    if (!hero || !name || !portrait) return;

    const ctx = gsap.context(() => {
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
        { scale: 1, yPercent: 0, color: "#ad94a2" },
        {
          scale: 0.62,
          yPercent: -10,
          color: "#2d1022",
          ease: "none",
          scrollTrigger: scroll,
        },
      );

      gsap.to(portrait, {
        yPercent: -5,
        scale: 0.93,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "+=85%", scrub: 0.6 },
      });

      if (bottomRef.current) {
        gsap.to(bottomRef.current, {
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "+=85%", scrub: 0.6 },
        });
      }
    }, hero);

    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={heroRef} className="ed-hero" aria-labelledby="hero-title">
      <div className="ed-hero__top">
        <span className="ed-label">Kenza Amoura — Portfolio</span>
        <span className="ed-label">{pick(profile.location)}</span>
      </div>

      <div className="ed-hero__stage">
        <h1 id="hero-title" ref={nameRef} className="ed-hero__name">
          {profile.firstName}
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

      <div ref={bottomRef} className="ed-hero__bottom">
        <p className="ed-label">{pick(profile.role)}</p>
        <p className="ed-label ed-hero__availability">PFE 2027</p>
      </div>
    </section>
  );
}
