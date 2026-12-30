import { lazy, Suspense, useEffect, useState } from "react";
import About from "./components/About";
// import Connect from "./components/Connect";
import Contact from "./components/Contact";
import CustomCursor from "./components/CustomCursor";
import Education from "./components/Education";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import GitHubSection from "./components/GitHubSection";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Nav, { type Theme } from "./components/Nav";
// import PositionFocus from "./components/PositionFocus";
import Projects from "./components/Projects";
// import Skills from "./components/Skills";
import SectionRail from "./components/SectionRail";
// import WhatIDo from "./components/WhatIDo";
import { useI18n } from "./lib/i18n";
import { usePointerFx } from "./lib/pointerFx";
import { useSmoothScroll } from "./lib/smoothScroll";

// The chat widget is not needed for first paint -- loaded once the page is idle.
const ChatWidget = lazy(() => import("./components/ChatWidget"));

function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export default function App() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [chatReady, setChatReady] = useState(false);

  // Inertial scrolling so section handoffs feel like pages, not a document.
  useSmoothScroll();

  // Magnetic buttons + 3D card tilt for precise pointers.
  usePointerFx();

  // Apply + persist theme (the inline script in index.html prevents a flash on load).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0b0b0f" : "#faf8fb";
    try {
      window.localStorage.setItem("kenza.theme", theme);
    } catch {
      /* storage blocked -- theme simply won't persist */
    }
  }, [theme]);

  // Defer the floating chat widget until the main thread is idle.
  useEffect(() => {
    let idleId = 0;
    let timeoutId = 0;
    const start = () => setChatReady(true);

    timeoutId = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(start, { timeout: 2500 });
      } else {
        start();
      }
    }, 1500);

    return () => {
      window.clearTimeout(timeoutId);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
    };
  }, []);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  return (
    <div className="relative min-h-dvh">
      {/* Fixed gradient + grid backdrop */}
      <div className="atmosphere" aria-hidden="true" />

      <a href="#main" className="skip-link">
        {t.skip}
      </a>

      <CustomCursor />

      <Nav theme={theme} onToggleTheme={toggleTheme} />
      <SectionRail />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Marquee />
        {/* <WhatIDo /> */}
        {/* <PositionFocus /> */}
        <Experience />
        <Projects />
        {/* <Skills /> */}
        <Education />
        <About />
        <GitHubSection />
        {/* <Connect /> */}
        <Contact />
      </main>

      <Footer />

      {chatReady ? (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      ) : null}
    </div>
  );
}
