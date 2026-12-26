import { useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  size: number;
  updated_at: string;
  pushed_at: string | null;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionCalendar {
  total: number;
  days: ContributionDay[];
}

export interface GitHubData {
  user: GitHubUser;
  repos: GitHubRepo[];
  contributions: ContributionCalendar | null;
  fetchedAt: number;
}

export type GitHubStatus = "idle" | "loading" | "success" | "error";

/* ------------------------------------------------------------------ */
/*  Constants & helpers                                                */
/* ------------------------------------------------------------------ */

export const GITHUB_USERNAME = "akmeonuzraa";

const CACHE_KEY = "kenza.github.v1";
/** Live stats are cached for 30 minutes to stay well inside GitHub's anonymous rate limit. */
const CACHE_TTL = 30 * 60 * 1000;

const LANGUAGE_COLORS: Record<string, string> = {
  Python: "#3572A5",
  "Jupyter Notebook": "#DA5B0B",
  TypeScript: "#3178c6",
  JavaScript: "#e8d44d",
  PHP: "#4F5D95",
  Dart: "#00B4AB",
  CSS: "#8b5cf6",
  HTML: "#e34c26",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#6b7280",
  Shell: "#89e051",
  Vue: "#41b883",
  Go: "#00ADD8",
  Rust: "#dea584",
  "C#": "#178600",
  Kotlin: "#A97BFF",
  Ruby: "#701516",
};

export const languageColor = (language: string | null): string =>
  (language && LANGUAGE_COLORS[language]) || "#8b8b8b";

export interface LanguageStat {
  name: string;
  percent: number;
}

/** Top languages by repository size (forked repos excluded when possible). */
export function topLanguages(repos: GitHubRepo[], limit = 4): LanguageStat[] {
  const own = repos.filter((repo) => !repo.fork && repo.language);
  const pool = own.length > 0 ? own : repos.filter((repo) => repo.language);

  const totals = new Map<string, number>();
  for (const repo of pool) {
    if (!repo.language) continue;
    totals.set(repo.language, (totals.get(repo.language) ?? 0) + Math.max(1, repo.size));
  }

  const sum = Array.from(totals.values()).reduce((acc, value) => acc + value, 0);
  if (sum === 0) return [];

  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, size]) => ({ name, percent: (size / sum) * 100 }));
}

/** Most recently pushed public repositories, skipping forks and the profile README repo. */
export function latestRepos(repos: GitHubRepo[], limit = 4): GitHubRepo[] {
  const own = repos.filter(
    (repo) =>
      !repo.fork &&
      repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase() &&
      !repo.name.toLowerCase().includes("trucknet"),
  );
  const pool = own.length > 0 ? own : repos.filter((repo) => !repo.fork && !repo.name.toLowerCase().includes("trucknet"));
  return [...pool]
    .sort(
      (a, b) =>
        Date.parse(b.pushed_at ?? b.updated_at) - Date.parse(a.pushed_at ?? a.updated_at),
    )
    .slice(0, limit);
}

/* ------------------------------------------------------------------ */
/*  Cache                                                              */
/* ------------------------------------------------------------------ */

function readCache(): GitHubData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubData;
    if (
      parsed?.user?.login === GITHUB_USERNAME &&
      Array.isArray(parsed.repos) &&
      typeof parsed.fetchedAt === "number" &&
      Date.now() - parsed.fetchedAt < CACHE_TTL
    ) {
      return parsed;
    }
  } catch {
    /* corrupt cache -- ignore */
  }
  return null;
}

function writeCache(data: GitHubData) {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked -- ignore */
  }
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal,
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return (await response.json()) as T;
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

/**
 * Fetches live GitHub stats for @akmeonuzraa once `enabled` becomes true
 * (i.e. when the section is about to scroll into view).
 */
export function useGitHub(enabled: boolean) {
  const [data, setData] = useState<GitHubData | null>(() => readCache());
  const [status, setStatus] = useState<GitHubStatus>(() => (readCache() ? "success" : "idle"));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled || data) return;

    const cached = readCache();
    if (cached) {
      setData(cached);
      setStatus("success");
      return;
    }

    const controller = new AbortController();
    setStatus("loading");

    (async () => {
      try {
        const [user, repos] = await Promise.all([
          fetchJson<GitHubUser>(`https://api.github.com/users/${GITHUB_USERNAME}`, controller.signal),
          fetchJson<GitHubRepo[]>(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
            controller.signal,
          ),
        ]);

        // Contribution calendar from a public, CORS-enabled mirror (non-fatal if it fails).
        let contributions: ContributionCalendar | null = null;
        try {
          const calendar = await fetchJson<{ contributions?: ContributionDay[] }>(
            `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
            controller.signal,
          );
          if (Array.isArray(calendar.contributions) && calendar.contributions.length > 0) {
            const days = calendar.contributions.filter(
              (day) => typeof day?.date === "string" && typeof day?.count === "number",
            );
            if (days.length > 0) {
              contributions = {
                total: days.reduce((sum, day) => sum + day.count, 0),
                days,
              };
            }
          }
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") throw error;
        }

        if (controller.signal.aborted) return;

        const payload: GitHubData = { user, repos, contributions, fetchedAt: Date.now() };
        writeCache(payload);
        setData(payload);
        setStatus("success");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [enabled, data, attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((value) => value + 1);
  };

  return { data, status, retry };
}
