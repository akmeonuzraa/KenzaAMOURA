import { loc, profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";

export default function Nav() {
  const { t, pick, lang, setLang, languages } = useI18n();

  return (
    <header className="ed-nav">
      <div className="ed-nav__inner">
        <a href="#top" className="ed-nav__brand">
          {profile.firstName} {profile.lastName}
          <span className="sr-only"> — {t.nav.home}</span>
        </a>

        <div className="flex items-center gap-6">
          <div className="ed-nav__section-links hidden items-center gap-6 md:flex">
            <a href="#numbers" className="ed-nav__link">{pick(loc("Numbers", "Chiffres"))}</a>
            <a href="#projects" className="ed-nav__link">{t.nav.projects}</a>
            <a href="#about" className="ed-nav__link">{t.nav.about}</a>
          </div>
          <a href={`mailto:${socials.email}`} className="ed-nav__link">
            {t.nav.contact}
          </a>

          <div role="group" aria-label={t.lang.label} className="ed-nav__lang">
            {languages.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                aria-label={`${code} — ${t.lang[code]}`}
                lang={code}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
