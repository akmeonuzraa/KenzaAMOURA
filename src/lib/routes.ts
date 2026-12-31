/** Every page of the site, in navigation order (drives push direction). */
export const PAGE_PATHS = [
  "/",
  "/experience",
  "/projects",
  "/education",
  "/about",
  "/github",
  "/contact",
] as const;

export type PagePath = (typeof PAGE_PATHS)[number];

export function isPage(value: string): value is PagePath {
  return (PAGE_PATHS as readonly string[]).includes(value);
}

export function normalizePath(raw: string): PagePath {
  const clean = raw.replace(/\/+$/, "") || "/";
  return isPage(clean) ? clean : "/";
}

/**
 * Maps an href to an internal page path, or `null` when the link should
 * behave normally (external URLs, downloads, the #main skip target…).
 * "#contact" → "/contact", "#top" → "/", "/projects" → "/projects".
 */
export function resolveHref(href: string): PagePath | null {
  if (href.startsWith("#")) {
    const slug = href.slice(1);
    if (!slug || slug === "top") return "/";
    const candidate = `/${slug}`;
    return isPage(candidate) ? candidate : null;
  }
  if (href.startsWith("/")) {
    const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    return isPage(path) ? path : null;
  }
  return null;
}
