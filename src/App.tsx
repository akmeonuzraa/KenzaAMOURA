import { useCallback, useState } from "react";
import AboutEditorial from "./editorial/AboutEditorial";
import ArchitectureMap from "./editorial/ArchitectureMap";
import Certifications from "./editorial/Certifications";
import ContactEditorial from "./editorial/ContactEditorial";
import Numbers from "./editorial/Numbers";
import Timeline from "./editorial/Timeline";
import Toolkit from "./editorial/Toolkit";
import "./editorial/editorial.css";
import Hero from "./components/Hero";
import Nav from "./components/Nav";
import { profile } from "./lib/content";
import { useI18n } from "./lib/i18n";

export default function App() {
  const { t } = useI18n();
  const [focusProjectId, setFocusProjectId] = useState<string | null>(null);
  const handleFocusProject = useCallback((id: string) => setFocusProjectId(id), []);
  const handleFocusConsumed = useCallback(() => setFocusProjectId(null), []);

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
        <Numbers />
        <Timeline />
        <AboutEditorial />
        <ArchitectureMap focusProjectId={focusProjectId} onFocusConsumed={handleFocusConsumed} />
        <Certifications />
        <Toolkit onSelectProject={handleFocusProject} />
        <ContactEditorial />
      </main>

      <footer className="ed-footer">
        <span className="ed-label">© {new Date().getFullYear()} {profile.fullName}</span>
        <span className="ed-label">Data Engineering · PFE 2027</span>
      </footer>
    </div>
  );
}
