import { profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";

export default function Nav() {
  const { t, lang, setLang, languages } = useI18n();

  return (
    <header className="ed-nav">
      <div className="ed-nav__inner">
        <a href="#top" className="ed-nav__brand">
          {profile.firstName} {profile.lastName}
          <span className="sr-only"> — {t.nav.home}</span>
        </a>

        <div className="flex items-center gap-6">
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
