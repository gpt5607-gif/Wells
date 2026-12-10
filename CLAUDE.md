# WELLS — handoff notes

Wellness app MVP for international university students in Seoul.
Live: https://wells-coral.vercel.app (landing) · https://wells-coral.vercel.app/app.html (app).
Vercel auto-deploys every push to `main`.

## Files
- `app.html` — the whole app prototype in one file (template + small custom runtime + data + i18n). Images are embedded as base64 in the `<style>` block.
- `admin.html` — admin console (demo login admin@wells.kr / wells-admin): dashboard, users (suspend/delete), bookings (attend/refund), programs (edit/hide/add). Shares localStorage keys with app.html: `wells.users`, `wells.bookings`, `wells.catalog` (written by app on load), `wells.programOverrides` (read by app). Swap the `DB` object for backend calls.
- `index.html` — landing page (uses `img/`).
- `fonts/` — self-hosted Pretendard (dynamic subset).
- `assets/` — source images (onboarding photos, buddy avatar strip, program photos, Seoul map, QR codes). Not loaded by the app.

## How app.html works
- `TPL` template with `{{holes}}`, `<sc-for list as>`, `<sc-if value>`; `comp.renderVals()` returns all values; `comp.setState()` re-renders the whole DOM.
- `window.__i18n(frag)` translates rendered text (dictionary `T`: `key: [zh, vi, ko]`, regex `RX`). Language = `prefs.lang` chosen in onboarding.
- Data: `D.P` programs, `D.PEOPLE`, `D.BUDDIES`, `D.GOING`, `IMG` (program id → `.ph-*` photo class). Avatars via CSS vars `--av-<key>`.
- Auth flow: Splash → Intro → Welcome → Sign up (account → profile → terms) → Verify email (demo code 123456) → Prefs → Home. Log in / Forgot password / social (mock) from Welcome; Log out on Me. `AUTH` object (above `class Component`) is a localStorage mock: swap each method for a backend call. Screen logic in `authVals(s)`.
- Main flow: Home → Discover → Wells Match (rule-based: distance → time → interests, optional buddy) → Program detail (Step 1 buddy) → Book & pay (Step 2; ₩25,000, first trial ₩15,000, buddy 10%) → Confirmation.
- Tabs: Home / Discover / Feed / Buddies (Buddies + Chat) / Me. Chat lists only requested buddies.

## Suggested next steps for deeper development
Split app.html into a real project (e.g. Vite + React/TS), move data to JSON / a backend, extract base64 images to files, add real auth, payments and chat.
