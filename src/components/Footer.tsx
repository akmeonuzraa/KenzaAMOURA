import { useState } from "react";
import { navSections, profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { ArrowUp, GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon, TrophyIcon } from "./Icons";

export default function Footer() {
  const { t, lang, setLang, languages, pick } = useI18n();
  const [zakenFound, setZakenFound] = useState(false);

  const socialLinks = [
    { label: "LinkedIn", href: socials.linkedin, icon: LinkedInIcon },
    { label: "GitHub", href: socials.github, icon: GitHubIcon },
    { label: "Instagram", href: socials.instagram, icon: InstagramIcon },
    { label: t.connect.email, href: `mailto:${socials.email}`, icon: MailIcon },
  ];

  return (
    <footer className="relative mt-8 border-t border-line bg-bg-soft/40">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2 font-mono text-sm font-bold text-white">
                KA
              </span>
              <span className="text-lg font-semibold tracking-[-0.02em] text-ink">{profile.fullName}</span>
              <span className="sr-only"> — {t.nav.home}</span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{t.footer.blurb}</p>

            <p className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-line bg-panel px-3.5 py-1.5 font-mono text-[11px] text-ink-soft">
              <span className="pulse-dot" aria-hidden="true" />
              {pick(profile.availability)}
            </p>

            {/* Easter egg */}
            <div className="mt-5">
              {zakenFound ? (
                <p
                  role="status"
                  className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1.5 font-mono text-[11px] text-accent-ink"
                >
                  <TrophyIcon className="h-3.5 w-3.5" />
                  {t.footer.zakenFound}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setZakenFound(true)}
                  className="chip font-mono text-[11px] transition-colors hover:border-accent hover:text-accent-ink"
                >
                  <TrophyIcon className="h-3.5 w-3.5 text-accent-ink" />
                  {t.footer.zaken}
                </button>
              )}
            </div>
          </div>

          {/* Explore */}
          <nav aria-label={t.footer.explore} className="md:col-span-3">
            <h2 className="eyebrow text-accent-ink">{t.footer.explore}</h2>
            <ul className="mt-4 grid gap-2.5">
              {navSections.map((section) => (
                <li key={section.id}>
                  <a href={section.href} className="text-sm text-muted transition-colors hover:text-ink">
                    {t.nav[section.id]}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" className="text-sm text-muted transition-colors hover:text-ink">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </nav>

          {/* Elsewhere */}
          <div className="md:col-span-2">
            <h2 className="eyebrow text-accent-ink">{t.footer.elsewhere}</h2>
            <ul className="mt-4 grid gap-2.5">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                const external = item.href.startsWith("http");
                return (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                      {external ? <span className="sr-only"> ({t.connect.opensNewTab})</span> : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Language */}
          <div className="md:col-span-2">
            <h2 className="eyebrow text-accent-ink">{t.footer.language}</h2>
            <div role="group" aria-label={t.lang.label} className="mt-4 inline-flex rounded-full border border-line bg-panel p-0.5">
              {languages.map((code) => {
                const selected = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={selected}
                    aria-label={`${code} — ${t.lang[code]}`}
                    lang={code}
                    className={
                      selected
                        ? "rounded-full bg-accent-strong px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white"
                        : "rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted transition-colors hover:text-ink"
                    }
                  >
                    {code}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">
              {pick(profile.location)} · {profile.timezone}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] text-muted">
            © {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}
          </p>
          <a href="#top" className="inline-flex items-center gap-2 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink">
            {t.footer.backToTop}
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
