import { createRateLimiter } from "./rate-limit.mjs";

/* ------------------------------------------------------------------ */
/*  Visitor counter — POST /api/visits                                 */
/*                                                                     */
/*  Storage backends, picked in order:                                 */
/*   1. Upstash Redis REST (also used by Vercel KV) when the REST URL   */
/*      + token env vars are set — atomic INCR, works on any host.      */
/*   2. Netlify Blobs when running inside a Netlify Function (zero     */
/*      extra configuration).                                           */
/*   3. An in-memory counter for local `vite dev` / `vite preview`      */
/*      (resets when the dev server restarts).                          */
/*                                                                     */
/*  Without a persistent backend in production the endpoint returns     */
/*  503 not_configured and the footer simply hides the counter.         */
/* ------------------------------------------------------------------ */

const DEFAULT_KEY = "portfolio:visits";
const BLOB_STORE = "portfolio";
const BLOB_KEY = "visits";

const BOT_UA =
  /bot\b|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|headlesschrome|lighthouse|curl\/|wget\//i;

const checkRateLimit = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 30 });

let memoryCount = 0;

function upstashConfig(env) {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function incrementUpstash({ url, token }, key) {
  const res = await fetch(`${url}/incr/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash responded ${res.status}`);
  const data = await res.json();
  const count = Number(data?.result);
  if (!Number.isFinite(count)) throw new Error("Upstash returned an unexpected response");
  return count;
}

/**
 * Netlify Blobs has no atomic increment, so read the current value and write
 * with an ETag condition (`onlyIfMatch` / `onlyIfNew`); retry if another
 * request won the race.
 */
async function incrementNetlifyBlobs(env) {
  const onNetlify = Boolean(
    env.NETLIFY_BLOBS_CONTEXT ||
      env.NETLIFY ||
      env.NETLIFY_SITE_ID ||
      env.SITE_ID ||
      globalThis.netlifyBlobsContext,
  );
  if (!onNetlify) return null;

  let store;
  try {
    const { getStore } = await import("@netlify/blobs");
    store = getStore({ name: BLOB_STORE, consistency: "strong" });
  } catch {
    return null;
  }

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const current = await store.getWithMetadata(BLOB_KEY, { type: "text", consistency: "strong" });
    const next = (Number.parseInt(current?.data ?? "0", 10) || 0) + 1;
    const result = current?.etag
      ? await store.set(BLOB_KEY, String(next), { onlyIfMatch: current.etag })
      : await store.set(BLOB_KEY, String(next), { onlyIfNew: true });
    if (result.modified) return next;
  }

  throw new Error("Netlify Blobs: too many concurrent increments");
}

/**
 * @param {{ env?: Record<string, string | undefined>, ip?: string, userAgent?: string, local?: boolean }} options
 * @returns {Promise<{ status: number, body: Record<string, unknown> }>}
 */
export async function handleVisits({ env = {}, ip = "unknown", userAgent = "", local = false } = {}) {
  // Crawlers and link-preview fetchers get a quiet OK without inflating the count.
  if (BOT_UA.test(userAgent)) {
    return { status: 200, body: { ok: true, counted: false } };
  }

  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return { status: 429, body: { ok: false, error: "rate_limited", retryAfter: limit.retryAfter } };
  }

  const key = env.VISITS_KEY || DEFAULT_KEY;

  try {
    const upstash = upstashConfig(env);
    if (upstash) {
      const count = await incrementUpstash(upstash, key);
      return { status: 200, body: { ok: true, counted: true, count } };
    }

    const blobCount = await incrementNetlifyBlobs(env);
    if (blobCount !== null) {
      return { status: 200, body: { ok: true, counted: true, count: blobCount } };
    }

    if (local) {
      memoryCount += 1;
      return { status: 200, body: { ok: true, counted: true, count: memoryCount } };
    }

    return { status: 503, body: { ok: false, error: "not_configured" } };
  } catch (error) {
    console.error("[api] visits storage error", error);
    return { status: 502, body: { ok: false, error: "storage_error" } };
  }
}
