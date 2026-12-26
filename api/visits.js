import { handleVisits } from "../server/visits.mjs";

/** Vercel Node.js function adapter — mapped automatically to /api/visits. */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ ok: false, error: "method_not_allowed" });
    return;
  }

  const forwarded = req.headers["x-forwarded-for"];
  const ip = ((Array.isArray(forwarded) ? forwarded[0] : forwarded) || "").split(",")[0].trim() || "anonymous";

  const result = await handleVisits({
    env: process.env,
    ip,
    userAgent: req.headers["user-agent"] || "",
  });

  if (result.body && typeof result.body.retryAfter === "number") {
    res.setHeader("Retry-After", String(result.body.retryAfter));
  }

  res.status(result.status).json(result.body);
}
