# Kenza AMOURA — Personal Portfolio

Bilingual (English / French) personal portfolio for **Kenza AMOURA**, AI Engineering Student specializing in Big Data & AI, open to a PFE internship in Data Science (2027).

Built with **Vite 7, React 19, TypeScript, Tailwind CSS v4 and Framer Motion**, with a self-hosted Three.js particle field in the hero, a live GitHub section, three contact forms and a floating “Ask my AI” assistant backed by a serverless function.

---

## How this site was built

I built this site with an AI coding agent. I set the direction: what matters, how it should feel, the design notes, the limits and the real facts about my work. I made the product calls and approved what went live. The agent wrote the code: it planned the work in phases, built the interface and animations, connected the content and data, fixed bugs and ran checks.

*FR : J’ai construit ce site avec un agent de code IA. J’ai donné la direction : ce qui compte, le ressenti voulu, les notes de design, les limites et les faits réels sur mon travail. J’ai pris les décisions produit et validé ce qui a été mis en ligne. L’agent a écrit le code : il a planifié le travail par phases, construit l’interface et les animations, relié le contenu et les données, corrigé les bugs et lancé les vérifications.*

---

## Highlights

- **Bilingual EN / FR** — instant language switcher (English by default), persisted in `localStorage`; updates `<html lang>`, title, description and Open Graph / Twitter tags.
- **Dark theme by default + light theme** — no flash on load (inline pre-paint script), toggle in the header, persisted.
- **Sections** — Hero, marquee, Experience, Projects (grid + accessible modal + other repos), Skills, Education & Certifications, About, live GitHub, Contact, Footer.
- **Contact** — three forms in one tabbed panel: *Say hello* (optional attachment), *Schedule a call*, *Internship opportunity*. Client + server validation, honeypot, per-IP rate limit, email delivery through Resend.
- **“Ask my AI” chat widget** — lazy-loaded after first idle, talks only to `/api/chat`; the LLM key and system prompt live server-side.
- **Live GitHub section** — public stats, latest repositories, top languages and last 12 months of contributions, fetched when the section nears the viewport and cached for 30 minutes.
- **Visitor counter** — footer shows the total visits from `POST /api/visits` (incremented once per browser session, bots ignored). Stored in Upstash Redis / Vercel KV or Netlify Blobs; hidden automatically when no store is configured.
- **Accessible & responsive** — skip link, semantic landmarks, focus-visible rings, modal focus trap / focus restore, labelled controls, `aria-live` chat log, reduced-motion support, no horizontal overflow on mobile.
- **SEO ready** — meta / OG / Twitter tags, JSON-LD Person schema, canonical URL, `robots.txt`, `sitemap.xml`, web manifest.
- **Self-hosted fonts** — Inter Variable + JetBrains Mono (Latin subset, SIL Open Font License) served from `/public/fonts`; no third-party font requests.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite 7 + `@vitejs/plugin-react` |
| Styles | Tailwind CSS v4 (CSS-first tokens in `src/index.css`) |
| Animation | Framer Motion + CSS |
| 3D | Three.js (raw `Points` particle field, lazy-loaded) |
| Icons | Hand-drawn inline SVG components (`src/components/Icons.tsx`) |
| Serverless | Netlify Functions 2.0 or Vercel Node functions (shared handlers in `server/`) |
| AI | Any OpenAI-compatible Chat Completions endpoint |
| Email | Resend HTTP API |

---

## Getting started

Requirements: **Node.js 20.19+ or 22.12+** (tested on Node 24) and npm.

```bash
npm install
npm run dev       # Vite dev server + local /api/chat, /api/contact, /api/visits
npm run build     # type-check (tsc -b) + production build into dist/
npm run preview   # serve the production build + local API routes
npm run lint      # ESLint
npm run typecheck # tsc -b
```

> **Local API:** copy `.env.example` to `.env` and add `AI_API_KEY` (chat) and/or `RESEND_API_KEY` (contact forms). `npm run dev` and `npm run preview` include a small Vite middleware (`server/vite-api.mjs`) that calls the same `server/chat.mjs` / `server/contact.mjs` / `server/visits.mjs` handlers under `/api/chat`, `/api/contact` and `/api/visits`, so no extra CLI is required for local testing. Without keys, the chat/contact routes return `503 not_configured` and the UI shows its friendly fallback message; the visitor counter falls back to an in-memory total locally.

---

## Project structure

```text
Kenza_Amoura/
├─ index.html                  # meta/OG/Twitter, JSON-LD, theme pre-paint script, font preloads
├─ netlify.toml                # build, /api/* → functions redirects, SPA fallback, security headers
├─ vercel.json                 # rewrites, headers (Vercel auto-detects /api/*.js)
├─ .env.example                # copy to .env for local function testing
├─ api/
│  ├─ chat.js                  # Vercel adapter → server/chat.mjs
│  ├─ contact.js               # Vercel adapter → server/contact.mjs
│  └─ visits.js                # Vercel adapter → server/visits.mjs
├─ netlify/functions/
│  ├─ chat.mjs                 # Netlify Functions 2.0 adapter → server/chat.mjs
│  ├─ contact.mjs              # Netlify Functions 2.0 adapter → server/contact.mjs
│  └─ visits.mjs               # Netlify Functions 2.0 adapter → server/visits.mjs
├─ server/
│  ├─ chat.mjs                 # LLM system prompt, request sanitising, provider call
│  ├─ contact.mjs              # validation + Resend email delivery
│  ├─ visits.mjs               # visitor counter (Upstash/KV REST, Netlify Blobs, memory)
│  ├─ rate-limit.mjs           # small in-memory rate limiter
│  └─ vite-api.mjs             # Vite dev/preview middleware for /api/chat, /api/contact, /api/visits
├─ public/
│  ├─ favicon.svg
│  ├─ apple-touch-icon.png     # 180×180
│  ├─ og-image.png             # 1200×630 social preview
│  ├─ robots.txt
│  ├─ sitemap.xml
│  ├─ site.webmanifest
│  ├─ fonts/                   # self-hosted woff2 (Inter, JetBrains Mono)
│  ├─ images/profile.jpg      # portrait photo (4:5)
│  ├─ covers/cover-*.svg       # 6 placeholder project covers
│  └─ cv/kenza-amoura-cv.pdf   # CV PDF
└─ src/
   ├─ main.tsx
   ├─ App.tsx                  # layout, theme state, deferred ChatWidget
   ├─ index.css                # design tokens, utilities, reduced-motion rules
   ├─ components/
   │  ├─ Nav.tsx               # sticky glass header, scroll progress, scroll-spy, theme + lang
   │  ├─ Hero.tsx              # name, role, CTAs, portrait, live Casablanca time
   │  ├─ ParticleField.tsx     # Three.js particle globe
   │  ├─ Marquee.tsx
   │  ├─ 
   │  ├─ 
   │  ├─ Experience.tsx        # 03
   │  ├─ Projects.tsx          # 04
   │  ├─ ProjectModal.tsx      # portal dialog, focus trap, Esc, scroll lock
   │  ├─ Skills.tsx            # 05
   │  ├─ Education.tsx         # 06
   │  ├─ About.tsx             # 07
   │  ├─ GitHubSection.tsx     # 08
   │  ├─ Connect.tsx           # 09
   │  ├─ Contact.tsx           # 10
   │  ├─ ChatWidget.tsx        # floating assistant
   │  ├─ VisitorCount.tsx      # footer visit counter (POST /api/visits)
   │  ├─ Footer.tsx
   │  ├─ Icons.tsx, Reveal.tsx, Section.tsx
   └─ lib/
      ├─ content.ts            # all factual / localized content (single source of truth)
      ├─ i18n.tsx              # EN + FR UI dictionaries and I18nProvider / useI18n
      ├─ github.ts             # GitHub API fetching, cache and selectors
      ├─ useNearViewport.ts    # IntersectionObserver helper
      └─ utils.ts
```

---

## Replacing the placeholders

All placeholder assets are intentionally obvious. Replace them before going live:

| What | Current placeholder | Replace with |
| --- | --- | --- |
| Portrait photo | `public/images/profile.jpg` (referenced by `profile.photoUrl` in `src/lib/content.ts`) | Already set from the supplied portrait; replace with a newer 4:5 portrait if desired |
| Project covers | `public/covers/cover-*.svg` / project images referenced in `src/lib/content.ts` | Replace with real screenshots (recommended ~1200×750 / 16:10) or update each `cover` path in `src/lib/content.ts` |
| CV (PDF) | `public/cv/kenza-amoura-cv.pdf` | Already present; replace with an updated CV while keeping the same filename (or update `profile.cvUrl`) |
| Social preview | `public/og-image.png` (1200×630) | A final 1200×630 PNG/JPG |
| Icons | `public/favicon.svg`, `public/apple-touch-icon.png` | Optional — replace with the final brand mark |
| Domain URLs | `https://kenzaamoura.com/` in `index.html` (canonical, OG/Twitter URLs), `public/robots.txt`, `public/sitemap.xml` | The real production domain |

---

## Editing content

- **Facts, dates, projects, skills, education, certifications** → `src/lib/content.ts`. Every localized value uses `loc(en, fr)` or `locList([en…], [fr…])`; plain fields such as titles and company names are shared.
- **UI strings** → `src/lib/i18n.tsx`. The French dictionary is typed against the English one (`const fr: Ui`), so the compiler flags any missing or extra key.
- **AI assistant knowledge** → the `SYSTEM_PROMPT` in `server/chat.mjs`. It contains the only facts the assistant is allowed to use; update it whenever the content changes.
- **Design tokens** (colors, glows, radii) → `:root` and `[data-theme="light"]` in `src/index.css`.

No content is hard-coded in components; everything visible comes from these files.

---

## Environment variables

Copy `.env.example` to `.env` for local testing and add the same variables in your hosting provider’s dashboard. **None of these are exposed to the browser** (no `VITE_` prefix).

| Variable | Required | Purpose |
| --- | --- | --- |
| `AI_API_KEY` | For chat | Key for any OpenAI-compatible Chat Completions provider (`OPENAI_API_KEY` is also accepted as a fallback) |
| `AI_BASE_URL` | No | Provider base URL, default `https://api.openai.com/v1` |
| `AI_MODEL` | No | Model name, default `gpt-4o-mini` |
| `AI_TIMEOUT_MS` | No | Upstream request timeout in ms, default `25000` (max `120000`); raise it for slower local models |
| `RESEND_API_KEY` | For contact forms | Resend API key (`https://resend.com/api-keys`) |
| `CONTACT_TO_EMAIL` | No | Inbox that receives messages, default `kenzaamoura20@gmail.com` |
| `CONTACT_FROM_EMAIL` | No | Verified Resend sender. Default `Kenza Portfolio <onboarding@resend.dev>` (testing only — delivers only to the Resend account owner). For production, verify a domain in Resend and use e.g. `Kenza Portfolio <hello@kenzaamoura.com>` |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | For the visitor counter on Vercel / other hosts | Upstash Redis REST credentials (Vercel KV exposes the same values as `KV_REST_API_URL` + `KV_REST_API_TOKEN`, which are also accepted). Netlify uses Netlify Blobs automatically and needs no variables. Without any store, the counter is hidden in production; local dev uses an in-memory count |
| `VISITS_KEY` | No | Redis key holding the visit total, default `portfolio:visits` |

Without `RESEND_API_KEY` the contact forms return `503 not_configured` and show a message inviting the visitor to email directly. Without an AI key the chat replies with the same kind of graceful message.

---

## Serverless API

All endpoints are `POST`, respond with `Cache-Control: no-store`, and share one handler across Netlify (`netlify/functions/*.mjs`) and Vercel (`api/*.js`). Chat and contact take JSON bodies.

### `POST /api/chat`

Request:

```json
{ "messages": [{ "role": "user", "content": "What did Kenza build at SOREAD-2M?" }] }
```

- Accepts only `user` / `assistant` roles, trims leading assistant turns, keeps the last 10 turns and caps each message at 1200 characters.
- Prepends the server-side system prompt, calls `${AI_BASE_URL}/chat/completions`, and limits history to a 7k-character budget.
- Rate limit: 20 requests / 10 minutes / IP (in-memory, best-effort).

Responses: `200 { ok: true, reply }` · `400 invalid_request` / `message_too_long` · `429 rate_limited` (+ `retryAfter`) · `502 upstream_error` · `503 not_configured` · `504 upstream_timeout`.

### `POST /api/contact`

Request:

```json
{
  "formType": "hello | call | internship",
  "name": "…",
  "email": "…",
  "company": "…",
  "role": "…",
  "duration": "…",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "topic": "…",
  "message": "…",
  "website": "",
  "attachment": { "name": "cv.pdf", "type": "application/pdf", "data": "<base64>" }
}
```

- `website` is a honeypot: if filled, the request is accepted (`200`) and silently dropped.
- Attachments (only for `hello`): PDF, DOC, DOCX, PNG, JPG; raw limit **3 MB** (keeps the base64 payload under serverless body limits). The client checks 3 MB / same formats before sending.
- Rate limit: 5 requests / 10 minutes / IP (in-memory, best-effort).
- Sends an email through Resend with `reply_to` set to the visitor and an optional attachment.

Responses: `200 { ok: true }` · `400 invalid | invalid_email | invalid_json | attachment_type` (+ `fields` when relevant) · `429 rate_limited` · `502 send_failed` · `503 not_configured`.

### `POST /api/visits`

Request: empty JSON body `{}`.

- Increments the total visit count and returns it. The footer widget sends this at most once per browser session (`sessionStorage`) and displays the returned total; reloading the page does not inflate the count.
- Storage is chosen server-side: Upstash Redis / Vercel KV REST (`INCR`, atomic) when `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` + `KV_REST_API_TOKEN`) are set → Netlify Blobs (automatic on Netlify, ETag-conditional writes with retries) → in-memory count for local Vite dev/preview.
- Known bots/crawlers (`bot`, `spider`, `crawler`, `headlesschrome`, `curl`, `wget`…) get a quiet `200 { ok: true, counted: false }` without incrementing. No IPs or personal data are stored; IPs are only used for the in-memory rate limit.
- Rate limit: 30 requests / hour / IP (in-memory, best-effort).

Responses: `200 { ok: true, counted: true, count }` · `200 { ok: true, counted: false }` (bots) · `429 rate_limited` (+ `retryAfter`, `Retry-After` header) · `502 storage_error` · `503 not_configured` (no persistent store in production — the footer hides the counter).

> **Note on rate limiting:** the limiter uses an in-memory `Map`, which is per serverless instance and resets on cold starts. It filters casual abuse; for strict guarantees, back `server/rate-limit.mjs` with a shared store (Upstash Redis, Vercel KV, Netlify Blobs…).

---

## Deployment

### Netlify (recommended)

`netlify.toml` already defines the build, publish directory, functions directory, `/api/*` redirects, SPA fallback and security headers.

1. Push the project to a Git repository (GitHub/GitLab/Bitbucket).
2. In Netlify: **Add new site → Import an existing project** and pick the repo.
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions` (read from `netlify.toml`)
3. In **Site configuration → Environment variables**, add `AI_API_KEY` (plus optional `AI_BASE_URL`, `AI_MODEL`) and `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`. The visitor counter works automatically through Netlify Blobs — no extra variables needed.
4. Deploy. Netlify serves `/api/chat`, `/api/contact` and `/api/visits` through the redirects in `netlify.toml` (`/.netlify/functions/:splat`).
5. Add your custom domain, then update the domain URLs listed in [Replacing the placeholders](#replacing-the-placeholders).

Or with the Netlify CLI:

```bash
npm install -g netlify-cli
netlify login
netlify init          # link or create the site
netlify env:set AI_API_KEY "sk-…"
netlify env:set RESEND_API_KEY "re_…"
netlify deploy --prod
```

### Vercel

1. Import the repository in Vercel. Framework preset **Vite** is detected automatically; `vercel.json` holds the rewrites/headers.
2. Build command `npm run build`, output directory `dist`. Files in `/api` become serverless functions automatically at `/api/chat`, `/api/contact` and `/api/visits`.
3. Add the environment variables above in **Project → Settings → Environment Variables**. For the visitor counter on Vercel, connect an Upstash Redis / Vercel KV store (it sets `KV_REST_API_URL` + `KV_REST_API_TOKEN`, or use the `UPSTASH_REDIS_REST_*` pair); otherwise the footer hides the counter.
4. Deploy.

### Local full-stack testing

```bash
cp .env.example .env           # add AI_API_KEY and/or RESEND_API_KEY
npm run dev                    # Vite + local /api/* middleware (recommended)
# or, to emulate the hosting platform's functions runtime:
npm install -g netlify-cli     # or: npm install -g vercel
netlify dev                    # Vite + Netlify Functions on /api/*
# or
vercel dev
```

To run the assistant entirely locally with [Ollama](https://ollama.com) (`ollama pull qwen2.5:7b-instruct`), set in `.env`:

```env
AI_API_KEY=ollama-local
AI_BASE_URL=http://127.0.0.1:11434/v1
AI_MODEL=qwen2.5:7b-instruct
AI_TIMEOUT_MS=90000
```

The first request may take longer while the model loads. For production, switch back to a hosted provider with credits (OpenAI, Groq, OpenRouter, Gemini's OpenAI-compatible endpoint, etc.).

### Static-only hosting

The frontend also builds for any static host (GitHub Pages, Cloudflare Pages static, S3…), but `/api/chat`, `/api/contact` and `/api/visits` will not exist there. The chat widget and forms surface a friendly error with a direct email fallback and the visitor counter stays hidden; to make them work, deploy on Netlify/Vercel or point the `fetch("/api/…")` calls to your own function URLs. Local `npm run dev` / `npm run preview` do include the API routes via `server/vite-api.mjs` (the visitor counter uses an in-memory total there).

---

## Live GitHub section

- Fetches `https://api.github.com/users/akmeonuzraa`, `/repos?per_page=100&sort=updated` and the contribution calendar from `https://github-contributions-api.jogruber.de/v4/akmeonuzraa?y=last` when the section is within ~420 px of the viewport.
- Results are cached for 30 minutes in `sessionStorage` (`kenza.github.v1`).
- Forks and the profile README repo are excluded; latest repositories are sorted by `pushed_at`; top languages are approximated from repository `size` (as labelled in the UI).
- Unauthenticated GitHub API calls are limited to 60 requests/hour/IP; the cache keeps normal browsing well under that. If you expect heavy traffic, add a token via a small proxy or raise the cache TTL in `src/lib/github.ts`.
- If the API fails (rate limit, offline), the section shows an explanatory card with a “Try again” button and a link to the GitHub profile.

---

## Accessibility, performance & SEO notes

- Skip-to-content link, one `<h1>`, labelled `<section>` landmarks, `aria-current="location"` on the active nav item.
- Project modal: `role="dialog"`, `aria-modal`, portal, focus trap, Escape/backdrop close, scroll lock with scrollbar compensation, focus restored on close.
- Chat widget: labelled dialog, `role="log"` with `aria-live="polite"`, keyboard submit (Enter sends, Shift+Enter newline), Escape closes and restores focus to the launcher.
- `prefers-reduced-motion`: disables reveal animations, marquee, pulse/shimmer loops and renders a single static Three.js frame.
- Three.js and the chat widget are code-split and loaded after first paint/idle; fonts are preloaded; below-the-fold images are lazy-loaded.
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are set in both `netlify.toml` and `vercel.json`.
- Before deployment, replace the placeholder `https://kenzaamoura.com/` URLs and re-run Lighthouse against the deployed domain.

---

## Points to verify before going live

1. **GED-2M naming** — the project is displayed as **GED-2M** (repo `akmeonuzraa/ged-2m-soread`), matching the actual repository.
2. **OKSER stack/date** — verified from `github.com/akmeonuzraa/Okser_Maroc` (HTML/CSS/JS + Vite, live demo on Vercel). Portfolio reflects the delivered static version (client request) and notes the initial stack choice (Vite + TS + Tailwind). Internship date set to 06–08/2025 per user confirmation.
3. **Social handles** — LinkedIn (`in/kenza-amoura-9b334a1b9`), GitHub (`akmeonuzraa`), Instagram (`@kenza_amoura`), email and phone are taken from the brief; double-check them before sharing the site.
4. **Resend sender** — `onboarding@resend.dev` works for testing only. Verify your sending domain and set `CONTACT_FROM_EMAIL` before launch.
5. **Placeholder assets** — six project covers and OG image remain placeholders (the portrait and CV are set); see [Replacing the placeholders](#replacing-the-placeholders).
