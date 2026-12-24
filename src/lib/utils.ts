/** Tiny className joiner -- keeps JSX readable without pulling in a dependency. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Check whether a URL points outside the current site. */
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
