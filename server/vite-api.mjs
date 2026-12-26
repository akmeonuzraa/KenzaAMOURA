/**
 * Vite dev/preview middleware for the serverless API routes.
 *
 * `vite dev` and `vite preview` do not execute the Netlify/Vercel adapters,
 * so without this plugin POST /api/chat, POST /api/contact and POST /api/visits
 * fall through to the SPA and return 404 / HTML. The middleware calls the exact
 * same handlers (`server/chat.mjs`, `server/contact.mjs`, `server/visits.mjs`)
 * with the environment loaded from `.env`, so they work locally too.
 */
import { handleChat } from "./chat.mjs";
import { handleContact } from "./contact.mjs";
import { handleVisits } from "./visits.mjs";

const API_PATHS = new Set(["/api/chat", "/api/contact", "/api/visits"]);

// 3 MB attachment -> ~4 MB base64 plus JSON overhead.
const MAX_BODY_BYTES = 6 * 1024 * 1024;

function sendJson(res, status, body, headers = {}) {
  if (res.writableEnded) return;
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.end(JSON.stringify(body));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;

    req.on("data", (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (tooLarge) {
        reject(Object.assign(new Error("payload_too_large"), { code: "PAYLOAD_TOO_LARGE" }));
        return;
      }
      if (chunks.length === 0) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("invalid_json"), { code: "INVALID_JSON" }));
      }
    });

    req.on("error", (error) => reject(error));
  });
}

function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded || "").split(",")[0].trim();
  return first || req.socket.remoteAddress || "local";
}

function warnIfMissing(server, env) {
  const warn = (message) => server.config.logger.warn(`[api] ${message}`);
  if (!(env.AI_API_KEY || env.OPENAI_API_KEY)) {
    warn("AI_API_KEY is not set — /api/chat will return 503 not_configured. Add it to .env and restart.");
  }
  if (!env.RESEND_API_KEY) {
    warn("RESEND_API_KEY is not set — /api/contact will return 503 not_configured. Add it to .env and restart.");
  }
}

/**
 * @param {Record<string, string | undefined>} env
 * @returns {import("vite").Plugin}
 */
export function localApi(env = {}) {
  /** @type {import("node:http").RequestListener} */
  const middleware = (req, res, next) => {
    const pathname = (req.url || "").split("?")[0];
    if (!API_PATHS.has(pathname)) {
      next();
      return;
    }

    void (async () => {
      if (req.method !== "POST") {
        sendJson(res, 405, { ok: false, error: "method_not_allowed" }, { Allow: "POST" });
        return;
      }

      let body = null;
      if (pathname !== "/api/visits") {
        try {
          body = await readJsonBody(req);
        } catch (error) {
          if (error && error.code === "PAYLOAD_TOO_LARGE") {
            sendJson(res, 413, { ok: false, error: "payload_too_large" });
          } else {
            sendJson(res, 400, { ok: false, error: "invalid_json" });
          }
          return;
        }
      }

      try {
        let result;
        if (pathname === "/api/visits") {
          result = await handleVisits({
            env,
            ip: clientIp(req),
            userAgent: req.headers["user-agent"] || "",
            local: true,
          });
        } else if (pathname === "/api/chat") {
          result = await handleChat(body, env, clientIp(req));
        } else {
          result = await handleContact(body, env, clientIp(req));
        }
        const headers = {};
        if (result.body && typeof result.body.retryAfter === "number") {
          headers["Retry-After"] = String(result.body.retryAfter);
        }
        sendJson(res, result.status, result.body, headers);
      } catch (error) {
        console.error("[api] unhandled error", error);
        sendJson(res, 500, { ok: false, error: "internal_error" });
      }
    })();
  };

  return {
    name: "kenza-local-api",
    configureServer(server) {
      server.middlewares.use(middleware);
      warnIfMissing(server, env);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
      warnIfMissing(server, env);
    },
  };
}
