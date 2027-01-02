import { useRef } from "react";
import { profile, quickFacts } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useEditorialReveal } from "./reveal";

const factLabels = {
  location: "Location",
  languages: "Languages",
  interests: "Interests",
  activities: "Activities",
  aka: "aka",
} as const;

export default function AboutEditorial() {
  const { t, pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  useEditorialReveal(sectionRef);

  return (
    <section id="about" ref={sectionRef} className="ed-section" aria-labelledby="about-title">
      <div className="ed-section__head">
        <span className="ed-label">03 — {t.nav.about}</span>
      </div>

      <div className="ed-about">
        <div>
          <h2 id="about-title" className="ed-serif ed-about__title ed-reveal">
            about
          </h2>
          <div className="ed-about__copy ed-reveal">
            {t.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <dl className="ed-facts ed-reveal">
            {quickFacts.map((fact) => (
              <div key={fact.key} className="ed-facts__row">
                <dt>{factLabels[fact.key as keyof typeof factLabels] ?? fact.key}</dt>
                <dd>{pick(fact.value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="ed-about__figure ed-reveal">
          <img src={profile.photoUrl} alt={t.hero.portraitAlt} width={800} height={1000} loading="lazy" decoding="async" />
          <figcaption>
            <span className="ed-label">{profile.fullName}</span>
            <span className="ed-label">{pick(profile.location)}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
