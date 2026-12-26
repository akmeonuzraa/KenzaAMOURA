import { handleVisits } from "../../server/visits.mjs";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

/**
 * Netlify Functions 2.0 adapter.
 * Routed to /api/visits by the redirect rule in netlify.toml.
 */
export default async (request) => {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
      status: 405,
      headers: { ...JSON_HEADERS, Allow: "POST" },
    });
  }

  const ip =
    request.headers.get("x-nf-client-connection-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "anonymous";

  const result = await handleVisits({
    env: process.env,
    ip,
    userAgent: request.headers.get("user-agent") || "",
  });

  const headers = { ...JSON_HEADERS };
  if (result.body && typeof result.body.retryAfter === "number") {
    headers["Retry-After"] = String(result.body.retryAfter);
  }

  return new Response(JSON.stringify(result.body), { status: result.status, headers });
};
