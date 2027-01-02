import { loc, profile } from "../lib/content";
import { useI18n } from "../lib/i18n";

export default function Nav() {
  const { t, pick, lang, setLang, languages } = useI18n();

  return (
    <header className="ed-nav">
      <div className="ed-nav__inner ed-nav__inner--stacked">
        <div className="ed-nav__left" aria-hidden="true" />

        <div className="ed-nav__center-stack">
          <a href="#top" className="ed-nav__brand ed-nav__brand--full">
            {profile.fullName}
            <span className="sr-only"> ? {t.nav.home}</span>
          </a>
          <nav className="ed-nav__center" aria-label={t.nav.primary}>
            <a href="#projects" className="ed-nav__link">{pick(loc("Work", "Projets"))}</a>
            <a href="#about" className="ed-nav__link">{t.nav.about}</a>
            <a href="#contact" className="ed-nav__link">{t.nav.contact}</a>
          </nav>
        </div>

        <div role="group" aria-label={t.lang.label} className="ed-nav__lang">
          {languages.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              aria-label={`${code} ? ${t.lang[code]}`}
              lang={code}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
