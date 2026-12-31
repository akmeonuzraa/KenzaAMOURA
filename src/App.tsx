import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
import { RouterProvider, useRouter, type PagePath } from "./lib/router";
import { usePointerFx } from "./lib/pointerFx";
import { useSmoothScroll } from "./lib/smoothScroll";
import { cn } from "./lib/utils";

// The chat widget is not needed for first paint -- loaded once the page is idle.
const ChatWidget = lazy(() => import("./components/ChatWidget"));

function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/** The content of each page — exactly one is mounted at a time. */
function PageBody({ path }: { path: PagePath }) {
  switch (path) {
    case "/experience":
      return <Experience />;
    case "/projects":
      return <Projects />;
    case "/education":
      return <Education />;
    case "/about":
      return <About />;
    case "/github":
      return <GitHubSection />;
    case "/contact":
      return <Contact />;
    default:
      return (
        <>
          <Hero />
          <Marquee />
        </>
      );
  }
}

/**
 * The page stage: holds the current page and plays the app-style push
 * transition between pages — the outgoing page slides away with a 3D tilt,
 * the incoming one swings in from the side. Each page owns its own scroll;
 * navigation resets it (restoring where you were when you come back).
 */
function Pages() {
  const { path, dir, transitioning, onExitComplete, onEnterComplete } = useRouter();
  const reduce = useReducedMotion();

  return (
    <div className={cn("page-stage", transitioning && "is-transitioning")}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={onExitComplete}>
        <motion.div
          key={path}
          className="page-root min-h-dvh"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 110, rotateY: dir * 8, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0.15 } }
              : {
                  opacity: 0,
                  x: dir * -90,
                  rotateY: dir * -6,
                  scale: 0.99,
                  transition: { duration: 0.25, ease: [0.4, 0, 1, 1] },
                }
          }
          transition={{ duration: reduce ? 0.2 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => onEnterComplete(path)}
        >
          <PageBody path={path} />
          <Footer />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function AppInner() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [chatReady, setChatReady] = useState(false);

  // Inertial scrolling inside the current page.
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
        <Pages />
      </main>

      {chatReady ? (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppInner />
    </RouterProvider>
  );
}
