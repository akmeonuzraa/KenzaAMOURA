import { profile } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { ArrowUp } from "./Icons";
import Reveal from "./Reveal";
import VisitorCount from "./VisitorCount";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="relative mt-8 border-t border-line bg-bg-soft/40">
      <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
        <Reveal margin="0px">
          <div className="max-w-3xl rounded-2xl border border-line bg-panel/40 p-5">
            <p className="eyebrow text-[10px] text-muted">{t.footer.builtTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.footer.builtText}</p>
          </div>
        </Reveal>
        <Reveal className="mt-5" delay={0.12} y={16} margin="0px">
          <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="font-mono text-[11px] text-muted">
                © {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}
              </p>
              <VisitorCount />
            </div>
            <a
              href="#top"
              className="link-draw inline-flex items-center gap-2 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink"
            >
              {t.footer.backToTop}
              <ArrowUp className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
