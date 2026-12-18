import { handleContact } from "../server/contact.mjs";

/** Vercel Node.js function adapter — mapped automatically to /api/contact. */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ ok: false, error: "method_not_allowed" });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== "object") {
    res.status(400).json({ ok: false, error: "invalid_json" });
    return;
  }

  const forwarded = req.headers["x-forwarded-for"];
  const ip = ((Array.isArray(forwarded) ? forwarded[0] : forwarded) || "").split(",")[0].trim() || "anonymous";

  const result = await handleContact(body, process.env, ip);
  res.status(result.status).json(result.body);
}
