import { profile } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { ArrowUp } from "./Icons";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="relative mt-8 border-t border-line bg-bg-soft/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col-reverse items-start justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-8">
        <p className="font-mono text-[11px] text-muted">
          © {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-2 font-mono text-[11px] text-muted transition-colors hover:text-accent-ink"
        >
          {t.footer.backToTop}
          <ArrowUp className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
