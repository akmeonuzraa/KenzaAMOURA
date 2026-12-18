/**
 * Tiny in-memory, per-instance rate limiter.
 * It is best-effort (serverless instances are ephemeral); for hard guarantees
 * put a shared store (Upstash, Vercel KV, Netlify Blobs…) behind the same API.
 */
export function createRateLimiter({ windowMs, max, maxKeys = 5000 }) {
  const buckets = new Map();

  return function check(ip = "unknown") {
    const now = Date.now();

    if (buckets.size >= maxKeys) {
      for (const [key, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(key);
      }
      if (buckets.size >= maxKeys) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) buckets.delete(oldestKey);
      }
    }

    const entry = buckets.get(ip);
    if (!entry || entry.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }

    entry.count += 1;
    if (entry.count > max) {
      return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
    }
    return { allowed: true, retryAfter: 0 };
  };
}
