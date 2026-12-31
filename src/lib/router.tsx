import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PAGE_PATHS, normalizePath, resolveHref, type PagePath } from "./routes";
import { syncScroll } from "./smoothScroll";

export type { PagePath } from "./routes";

interface RouterValue {
  path: PagePath;
  /** +1 when the new page comes after the current one, -1 when before. */
  dir: number;
  /** True while the push transition plays — gives the stage its 3D perspective. */
  transitioning: boolean;
  /** Called by the outgoing page once its exit finishes: restore the incoming page's scroll. */
  onExitComplete: () => void;
  /** Called by the incoming page once its enter finishes: end the perspective window. */
  onEnterComplete: (path: PagePath) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components -- a hook lives with its provider, like useI18n
export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside <RouterProvider>");
  return value;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<PagePath>(() => normalizePath(window.location.pathname));
  const [dir, setDir] = useState(1);
  const [transitioning, setTransitioning] = useState(false);

  const pathRef = useRef(path);
  const scrollMemory = useRef(new Map<string, number>());
  const enterTimer = useRef(0);

  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  const goTo = useCallback((target: PagePath) => {
    const current = pathRef.current;
    if (target === current) {
      // Already on this page: "tap the tab again" → back to the top.
      syncScroll(0);
      return;
    }
    scrollMemory.current.set(current, window.scrollY);
    setDir(PAGE_PATHS.indexOf(target) >= PAGE_PATHS.indexOf(current) ? 1 : -1);
    window.history.pushState({}, "", target);
    window.clearTimeout(enterTimer.current);
    setTransitioning(true);
    setPath(target);
  }, []);

  // Browser back/forward walks the same page stack.
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

    const onPopState = () => {
      const target = normalizePath(window.location.pathname);
      const current = pathRef.current;
      if (target === current) return;
      scrollMemory.current.set(current, window.scrollY);
      setDir(PAGE_PATHS.indexOf(target) >= PAGE_PATHS.indexOf(current) ? 1 : -1);
      window.clearTimeout(enterTimer.current);
      setTransitioning(true);
      setPath(target);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // One document-level listener turns every internal link on the site —
  // nav, rail, hero buttons, footer, mobile menu — into a page navigation,
  // without touching their markup. Modifier clicks and new tabs are left
  // to the browser.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank") return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const target = resolveHref(href);
      if (!target) return;
      event.preventDefault();
      goTo(target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [goTo]);

  const onExitComplete = useCallback(() => {
    // The outgoing page is gone (invisible either way): reset the incoming
    // page's scroll synchronously, before its first paint, so its reveals
    // are evaluated from the top of the page.
    syncScroll(scrollMemory.current.get(pathRef.current) ?? 0);
  }, []);

  const onEnterComplete = useCallback((donePath: PagePath) => {
    if (donePath !== pathRef.current) return; // an older page finishing its exit
    window.clearTimeout(enterTimer.current);
    // Fallback: never leave the perspective class stuck on.
    enterTimer.current = window.setTimeout(() => setTransitioning(false), 50);
  }, []);

  return (
    <RouterContext.Provider value={{ path, dir, transitioning, onExitComplete, onEnterComplete }}>
      {children}
    </RouterContext.Provider>
  );
}
