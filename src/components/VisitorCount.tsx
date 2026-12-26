import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { UsersIcon } from "./Icons";

const SESSION_KEY = "kenza.visits";

function readCachedCount(): number | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

// Module-level promise so React StrictMode's double effect (and any remount)
// only ever sends one increment request per page load.
let pending: Promise<number | null> | null = null;

function loadCount(): Promise<number | null> {
  if (pending) return pending;
  pending = fetch("/api/visits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as { ok?: boolean; count?: unknown };
      return data.ok === true && typeof data.count === "number" ? data.count : null;
    })
    .catch(() => null)
    .then((count) => {
      if (count !== null) {
        try {
          window.sessionStorage.setItem(SESSION_KEY, String(count));
        } catch {
          /* storage blocked -- count still shows for this page load */
        }
      }
      return count;
    });
  return pending;
}

/**
 * Footer visitor counter. Counts at most once per browser session, shows the
 * running total from /api/visits, and hides itself when no counter backend
 * is configured.
 */
export default function VisitorCount() {
  const { t, locale } = useI18n();
  const [count, setCount] = useState<number | null>(readCachedCount);

  useEffect(() => {
    if (count !== null) return;
    let cancelled = false;
    void loadCount().then((next) => {
      if (!cancelled && next !== null) setCount(next);
    });
    return () => {
      cancelled = true;
    };
  }, [count]);

  if (count === null) return null;

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
      <UsersIcon className="h-3.5 w-3.5 shrink-0" />
      <span>
        <span className="tabular-nums text-ink-soft">{new Intl.NumberFormat(locale).format(count)}</span>{" "}
        {t.footer.visits}
      </span>
    </span>
  );
}
