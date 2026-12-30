# WELLS — handoff notes

Wellness app MVP for international university students in Seoul.
Live: https://wells-coral.vercel.app (landing) · https://wells-coral.vercel.app/app (app) · /admin (admin console).
Vercel auto-deploys every push to `main`.

## Files
- `app.html` — the whole app prototype in one file (template + small custom runtime + data + i18n). Images are embedded as base64 in the `<style>` block.
- `admin.html` — admin console (Korean): dashboard, users (suspend/delete), bookings (attend/refund status), programs (edit/hide/add). Talks to `/api/admin/*`.
- `api/index.js` + `api/_lib/` — the server: one Vercel function for all `/api/*` routes. `app.js` routes and rules, `db.js` Postgres + first-run setup, `schema.js` tables and migrations, `crypto.js`, `mail.js` (Naver, Gmail or Resend).
- `scripts/dev.mjs`, `test/api.test.mjs` — local server and API tests, both on PGlite (no database install).
- `ut.html` + `ut-assets/` — usability-test build at `/ut`, separate from the app: no server calls, sample data only. `data.js` content and texts `[en, zh, vi, ko]`, `app.js` the redesigned app (3 questions → match cards → book → the class circle, a group chat of everyone who booked → after class: add friends, rebook, post to the feed), `research.js` tasks, questions, logging and results (kept in the browser's localStorage). `/ut?free` = no tasks, `/ut?p=P03&lang=zh` = link for a remote participant. No buddy picking and no buddy discount here; the live app stays as it is. `node scripts/build-ut.mjs <out.html>` packs it into one file that opens without a server.
- `index.html` — landing page (uses `img/`).
- `fonts/` — self-hosted Pretendard (dynamic subset).
- `assets/` — source images (onboarding photos, buddy avatar strip, program photos, Seoul map, QR codes). Not loaded by the app.

## How app.html works
- `TPL` template with `{{holes}}`, `<sc-for list as>`, `<sc-if value>`; `comp.renderVals()` returns all values; `comp.setState()` re-renders the whole DOM.
- `window.__i18n(frag)` translates rendered text (dictionary `T`: `key: [zh, vi, ko]`, regex `RX`). Language = `prefs.lang` chosen in onboarding.
- Data: `D.P` programs, only from the server (added in /admin; `BLANK` fills in what the form does not ask for, `IMG` maps type → `.ph-*` photo). `D.PEOPLE`, `D.BUDDIES`, `D.GOING`, `POSTS`, `EVENTS`, `CIRCLES` are empty until the server has them; the screens show an empty state. Your avatar is your initial.
- Auth flow: Splash → Intro → Welcome → Sign up (account → profile → terms) → Verify email → Prefs → Home. Log in / Forgot password from Welcome; reset emails open `/app#reset=<token>`; Log out on Me. `AUTH` object (above `class Component`) is the API client and caches the account and programs for render(); async actions go through `this.run()`. Google/Apple buttons are hidden (`socialOn: false`) until the server supports them. Screen logic in `authVals(s)`.
- Main flow: Home → Discover → Wells Match (rule-based: distance → time → interests, optional buddy) → Program detail (Step 1 buddy) → Book & pay (Step 2; ₩25,000, first trial ₩15,000, buddy 10%) → Confirmation.
- Tabs: Home / Discover / Feed / Buddies (Buddies + Chat) / Me. Chat lists only requested buddies.

## Server
- `npm install`, `npm run dev` → http://localhost:5173 (data in `~/.wells-dev`, admin wellsadmin / wells-admin, codes shown on screen, reset links in the terminal). `npm test` runs the API tests.
- Env vars: see `.env.example`. Production needs `DATABASE_URL`, `ADMIN_ID`, `ADMIN_PASSWORD`; tables and the first admin are created on the first request. Without `MAIL_USER` + `MAIL_APP_PASSWORD` (or `RESEND_API_KEY` + `MAIL_FROM`), sign-up is refused unless `DEMO_EMAIL_CODES=1`, and password reset is off.
- The server sets prices; `priceOf()` in `api/_lib/app.js` and the checkout code in `app.html` must match.
- Class dates: `programs.on_date` (sent as `date`), Seoul time as `YYYY-MM-DD` text, set in /admin. One program = one date. No date yet → listed as "Date coming soon", not bookable; past → gone from the app. Changing the date moves its bookings; a past class with bookings cannot change date. `programs.day` is unused.
- `SCHEMA` only runs on an empty database. Put later table changes in `MIGRATIONS` in `schema.js`; each runs once, on the next cold start.
- Still demo: payment (no money moves), chat, feed, buddy matching.

## Suggested next steps for deeper development
Split app.html into a real project (e.g. Vite + React/TS), extract base64 images to files, add real payments and chat.
