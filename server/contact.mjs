import { createRateLimiter } from "./rate-limit.mjs";

/* ------------------------------------------------------------------ */
/*  Contact form handler                                               */
/*  Validates three form types and delivers them by email via Resend.  */
/*  Env: RESEND_API_KEY · CONTACT_TO_EMAIL · CONTACT_FROM_EMAIL        */
/* ------------------------------------------------------------------ */

const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024; // 3 MB raw ≈ 4 MB base64 (fits Netlify + Vercel body limits)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);
const ALLOWED_EXT = /\.(pdf|docx?|png|jpe?g)$/i;

const checkRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 5 });

function fail(status, error, fields) {
  return { status, body: fields ? { ok: false, error, fields } : { ok: false, error } };
}

const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function validatePayload(type, data) {
  const errors = [];

  if (data.name.length < 2) errors.push("name");
  if (!EMAIL_RE.test(data.email) || data.email.length > 200) errors.push("email");
  if (data.date && !DATE_RE.test(data.date)) errors.push("date");
  if (data.time && !TIME_RE.test(data.time)) errors.push("time");

  if (type === "hello") {
    if (data.message.length < 10) errors.push("message");
  } else if (type === "call") {
    if (data.topic.length < 2) errors.push("topic");
  } else if (type === "internship") {
    if (data.company.length < 2) errors.push("company");
    if (data.role.length < 2) errors.push("role");
    if (data.duration.length < 1) errors.push("duration");
    if (data.message.length < 10) errors.push("message");
  }

  return errors;
}

function parseAttachment(raw) {
  if (!raw || typeof raw !== "object") return { attachment: null };

  const fileName = clean(raw.name, 160) || "attachment";
  const mime = clean(raw.type, 120).toLowerCase();
  const base64 = typeof raw.data === "string" ? raw.data.replace(/^data:[^;]+;base64,/, "") : "";

  if (!base64 || !/^[A-Za-z0-9+/=\r\n]+$/.test(base64)) {
    return { error: { status: 400, code: "attachment_type" } };
  }

  const allowed = ALLOWED_EXT.test(fileName) || ALLOWED_MIME.has(mime);
  if (!allowed) return { error: { status: 400, code: "attachment_type" } };

  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) return { error: { status: 400, code: "attachment_type" } };
  if (buffer.length > MAX_ATTACHMENT_BYTES) return { error: { status: 413, code: "attachment_too_large" } };

  const safeName = fileName.replace(/[^\w.\-() ]+/g, "_").slice(0, 120) || "attachment";
  return { attachment: { filename: safeName, content: buffer.toString("base64") } };
}

function buildEmail(type, data, attachment) {
  const lines = [];
  const add = (label, value) => {
    if (value) lines.push(`${label}: ${value}`);
  };

  add("Form", type === "hello" ? "Say hello" : type === "call" ? "Schedule a call" : "Internship opportunity");
  lines.push("");
  add("Name", data.name);
  add("Email", data.email);
  add("Company", data.company);
  add("Role", data.role);
  add("Duration", data.duration);
  add("Preferred date", data.date);
  add("Preferred time", data.time);
  add("Topic", data.topic);
  if (data.message) {
    lines.push("", "Message:", data.message);
  }
  if (attachment) {
    lines.push("", `Attachment: ${attachment.filename} (${Math.round((attachment.content.length * 3) / 4 / 1024)} KB)`);
  }
  lines.push("", `Sent from the portfolio contact form · ${new Date().toISOString()}`);

  const subject =
    type === "internship"
      ? `Portfolio — internship opportunity from ${data.company}`
      : type === "call"
        ? `Portfolio — call request from ${data.name}${data.company ? ` (${data.company})` : ""}`
        : `Portfolio — message from ${data.name}`;

  return { subject: subject.slice(0, 180), text: lines.join("\n") };
}

/**
 * Core handler shared by the Netlify and Vercel adapters.
 * @returns {Promise<{ status: number, body: Record<string, unknown> }>}
 */
export async function handleContact(body, env = process.env, ip = "anonymous") {
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "invalid_json");

  // Honeypot: silently accept bot submissions so they don't retry.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return { status: 200, body: { ok: true } };
  }

  const limit = checkRateLimit(ip);
  if (!limit.allowed) return fail(429, "rate_limited");

  const type = body.formType;
  if (type !== "hello" && type !== "call" && type !== "internship") return fail(400, "invalid", ["formType"]);

  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 200).toLowerCase(),
    company: clean(body.company, 160),
    role: clean(body.role, 160),
    duration: clean(body.duration, 80),
    message: clean(body.message, 5000),
    date: clean(body.date, 10),
    time: clean(body.time, 5),
    topic: clean(body.topic, 160),
  };

  const errors = validatePayload(type, data);
  if (errors.length > 0) {
    const primary = errors.includes("email") ? "invalid_email" : "invalid";
    return fail(400, primary, errors);
  }

  let attachment = null;
  if (type === "hello" && body.attachment) {
    const parsed = parseAttachment(body.attachment);
    if (parsed.error) return fail(parsed.error.status, parsed.error.code);
    attachment = parsed.attachment;
  }

  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return fail(503, "not_configured");

  const to = env.CONTACT_TO_EMAIL || "kenzaamoura20@gmail.com";
  const from = env.CONTACT_FROM_EMAIL || "Kenza Portfolio <onboarding@resend.dev>";
  const { subject, text } = buildEmail(type, data, attachment);

  const payload = {
    from,
    to: [to],
    reply_to: data.email,
    subject,
    text,
    ...(attachment ? { attachments: [attachment] } : {}),
  };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[contact] email provider error", response.status, detail.slice(0, 300));
      return fail(502, "send_failed");
    }

    return { status: 200, body: { ok: true } };
  } catch (error) {
    console.error("[contact] request failed", error?.name || error);
    return fail(502, "send_failed");
  }
}
