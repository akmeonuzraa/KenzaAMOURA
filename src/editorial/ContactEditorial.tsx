import { useRef } from "react";
import { loc, profile, quickFacts, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { useEditorialReveal } from "./reveal";

export default function ContactEditorial() {
  const { t, pick } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  useEditorialReveal(sectionRef);

  return (
    <section id="contact" ref={sectionRef} className="ed-section !border-b-0" aria-labelledby="contact-title">
      <div className="ed-section__head">
        <span className="ed-label">07 — {t.nav.contact}</span>
      </div>

      <h2 id="contact-title" className="ed-serif ed-contact__title ed-reveal">
        {pick(loc("Let's build something useful.", "Construisons quelque chose d'utile."))}
      </h2>

      <a href={`mailto:${socials.email}`} className="ed-contact__email ed-reveal">
        {socials.email}
      </a>

      <div className="ed-contact__grid ed-reveal">
        <div className="ed-contact__col">
          <span className="ed-label">Availability</span>
          <p>{pick(profile.availability)}</p>
          <p className="mt-2">{pick(profile.location)} · {profile.timezone}</p>
        </div>

        <div className="ed-contact__col">
          <span className="ed-label">Direct</span>
          <p>
            <a href={socials.phoneHref}>{socials.phone}</a>
          </p>
          <p className="mt-2">
            <a href={profile.cvUrl} target="_blank" rel="noreferrer">
              {t.hero.cv} (PDF) ↗
            </a>
          </p>
        </div>

        <div className="ed-contact__col">
          <span className="ed-label">Elsewhere</span>
          <p>
            <a href={socials.github} target="_blank" rel="noreferrer">GitHub @{socials.githubHandle} ↗</a>
          </p>
          <p className="mt-1">
            <a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </p>
          <p className="mt-1">
            <a href={socials.instagram} target="_blank" rel="noreferrer">Instagram {socials.instagramHandle} ↗</a>
          </p>
        </div>
      </div>

      <p className="ed-label mt-10">
        {pick(quickFacts[1].value).toUpperCase()}
      </p>
    </section>
  );
}
