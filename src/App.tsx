import Hero from "./components/Hero";
import Nav from "./components/Nav";
import { useI18n } from "./lib/i18n";

export default function App() {
  const { t } = useI18n();

  return (
    <div className="relative min-h-dvh">
      {/* Paper backdrop */}
      <div className="atmosphere" aria-hidden="true" />

      <a href="#main" className="skip-link">
        {t.skip}
      </a>

      <Nav />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
      </main>
    </div>
  );
}
