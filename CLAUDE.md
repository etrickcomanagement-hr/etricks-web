# eTricks website: handoff guide for Claude

Read this whole file before changing anything. (README.md is older and partly out of date; this file wins.) It explains what the site is, how the owner likes to work,
where everything lives, and what is still unfinished.

---

## 1. What this is

- Marketing website for **eTricks**, an eCommerce agency in Multan, Pakistan. Brand: black background, neon lime `#b6ff00`, logo `public/logo.webp`.
- Live: **https://www.etricks.co** (served by Vercel). `https://etricks.co` currently redirects to `www` (see "Open items").
- Code: GitHub repo `etrickcomanagement-hr/etricks-web`, branch `main`. Vercel deploys automatically on every push to `main`.
- Domain `etricks.co` is registered at **Namecheap** and its DNS is at Namecheap (A record for `@`, CNAME for `www` to Vercel).
- The backend (enquiries, call bookings, dashboard) runs on **Railway** (Node + Postgres), see section 8.
- There is also a **Hostinger** shared hosting plan. It currently holds only an empty WordPress placeholder. It may be used for the `hello@etricks.co` mailbox. The owner chose Railway, not Hostinger, for the backend.

## 2. How the owner works (important)

- The owner writes in **Roman Urdu / Hinglish**, usually with screenshots. Reply in the same style: simple Roman Urdu, short, plain. Explain what changed and what was not checked.
- **Always ask before `git push`.** Commit locally, then ask "Kya ab GitHub par push kar doon?". Only push after a clear yes ("Haan, push karo"). Every push goes live.
- Commit with `git -c core.autocrlf=false commit`. One focused commit per request.
- After each push, tell the owner to wait for the Vercel deploy to be "Ready" and hard refresh (Ctrl+F5) or use a private tab.
- Verify visual changes in the browser before saying they are done (desktop and phone width, 375px). Say clearly what you did not check.
- Write the brand as **eTricks** in site copy, even when the owner's pasted text says "Etricks". Keep the owner's wording otherwise; do not rewrite their descriptions.
- The owner wants original, premium, "award level" design: smooth animations, 3D touches, no copy-paste from reference sites.
- Do **not** change the desktop hero background shader (`src/Liquid.jsx`, the desktop hash) or the 3D objects unless asked. The owner asked to keep them exactly as they were.
- Screenshots of seller dashboards (portfolio): the owner asked **not to crop** eBay/Etsy/Walmart screenshots, and chose to publish them without blurring bank or store names. A visitor's personal name in one Etsy screenshot was blurred on purpose. Never publish a member of the public's personal data.

## 3. Stack and commands

- Vite 8 (rolldown) + React 19, react-router-dom 7, framer-motion (`LazyMotion`, import `{ m as motion }`, features in `src/motionFeatures.js`), Lenis smooth scroll (`window.__lenis`), three.js (lazy), d3-geo + topojson (globe), raw WebGL (`Liquid.jsx`).
- Fonts: DM Sans (all text, headings use `--serif` which maps to DM Sans) and DM Mono, from Google Fonts.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

The Claude desktop app has a launch config named `etricks` (dev server on port 5173) in `.claude/launch.json` one folder up.

## 4. Pages (routes are in `src/App.jsx`)

| Route | File / component | Notes |
|---|---|---|
| `/` | `pages.jsx` Home | hero (`Liquid`), logo rows, Statement, Talk section, Services rows, Platform stack, Results, Process, Promises, Global reach, team list, FAQ, contact, giant marquee |
| `/services` | `pages-inner.jsx` ServicesPage | |
| `/management` | `management.jsx` | platform list rows link to platform pages |
| `/our-team-work` | `pages-inner.jsx` WorkPage | every platform's portfolio on one page |
| `/about` | `pages-inner.jsx` About | office band, story, vision/mission + "operating system", markets, timeline, founder |
| `/team` | `pages-inner.jsx` TeamPage + `teamprofile.jsx` | cards + profile dialog |
| `/talk` | `talk.jsx` | orb + booking dialog |
| `/contact` | `pages-inner.jsx` ContactPage, form in `sections.jsx` | |
| `/tiktok-shop` `/ebay` `/etsy` `/walmart` | `tiktok.jsx` `ebay.jsx` `etsy.jsx` `walmart.jsx` | platform service pages, styles in `ebay.css` |
| `*` | NotFound (404, `noindex`) | |

Menu items: `NAV` in `App.jsx`. Footer links are also in `App.jsx`.

## 5. Where content lives

Almost all copy is in **`src/data.js`**:

- `CONTACT` email, phone, WhatsApp, socials. `BOOKING` days + time slots (Pakistan time). `BACKEND` backend URL (empty = FormSubmit).
- `SERVICES` (six services, with `subtitle`, `sub` cards, `note`, `cta`), `PLATFORMS` + `PLATFORM_DETAIL` (stacked platform cards), `MANAGE_PLATFORMS` (Management page list), `FAQS`, `STEPS`, `PROMISES`, `PILLARS`, `WORK_STEPS`, `WHY_TEAM`, `ACTIVITY`, `OFFICE`, `MARKETS`.
- `FOUNDER` (Shah Mohsin) and `TEAM` (7 people: Shah Mohsin, Syed Sheraz, Talha Syed, Muhammad Hamza, Muhammad Zeeshan, Tahreem Afzal, Kawish Khan). Photos `public/team-*.webp`, 900x900 squares (Syed Sheraz uses `team-shahraz.webp`, Zeeshan uses `team-trainer.webp`).
- `RESULTS`: portfolio cards (see section 7).
- Platform page text lives at the top of each platform file (`MODELS`, `SERVICES`, `STEPS`, ...).
- Market cards on About: `CARDS` in `src/showcase.jsx`.

Images: `public/`. Portfolio screenshots: `public/results/`. Convert new images to WebP (Python Pillow works).

## 6. Design system

- Colours (`src/index.css` `:root`): `--bg #050505`, `--paper #eceee6`, `--lime #b6ff00`, `--text`, `--mute`, `--line`.
- CSS files load in `src/main.jsx` order; **`src/sans-headings.css` loads last and holds later overrides**, including the mobile polish block. Put global tweaks there.
- Shared UI in `src/ui.jsx`: `Reveal`, `Words` (word-by-word heading, `em` = words in lime), `ScrubText`, `Magnetic`, `Counter`, `BigLink`, `Curtain`, `Link`.
- Platform logos are drawn in code in `src/logos.jsx` (`PlatformLogo`, `LogoMarquee`, `Rotator`, `LogoRow`), not official logo files.
- Hero shader `src/Liquid.jsx`: on phones it swaps only the noise hash (`HASH_PHONE`) because phone GPUs made the original `sin()` hash blocky. Desktop is untouched.
- Mobile matters: check 375px width. No horizontal scroll (`html { overflow-x: clip }`).

## 7. Portfolio / results

- Data: `RESULTS` in `data.js`. Component: `src/results.jsx` + `results.css`.
- Entry fields: `id, platform, tag, currency, whole, gmvLabel, gmv, gmvUp, gmvNote, shots [[src, caption]], stats [[label, value]], highlights [[label, value, note]], source, period`. `whole: true` = never crop the screenshot previews.
- Current accounts: TikTok Shop x2, eBay x2, Etsy x2, Walmart x2. Clicking a screenshot opens a full-size lightbox.
- `<Results />` without props shows platform tabs (Home, Management). `<Results platform="eBay" />` shows one platform (platform pages). `explore` prop adds the "Explore our ... portfolio" panel; the links are in `EXPLORE` in `results.jsx`.
- `/our-team-work` builds itself from `RESULTS`, so a new platform's results appear there automatically.

### Adding a new platform page (Amazon, Shopify, Temu are still missing)
1. Copy `src/ebay.jsx` to e.g. `src/amazon.jsx`, replace the text, keep `import './ebay.css'`.
2. `App.jsx`: lazy import, `<Route path="/amazon" ...>`, an entry in `SEO`, a footer link.
3. Add the path to `PLATFORM_PAGES` in `blocks.jsx`, `PAGES` in `management.jsx`, `EXPLORE` in `results.jsx`.
4. Add the URL to `public/sitemap.xml`.
5. Add results to `RESULTS` and screenshots to `public/results/`.

## 8. Forms, booking and the backend

- Contact form (`sections.jsx`) and booking dialog (`talk.jsx`) both call `sendInquiry()` in **`src/api.js`**.
- `BACKEND.url` (in `src/data.js`) is `https://api.etricks.co` (Railway). If it is empty, everything goes to **FormSubmit** (`https://formsubmit.co/ajax/hello@etricks.co`). FormSubmit needs a one-time activation click in the `hello@etricks.co` inbox, and that mailbox must exist. Not confirmed yet.
- **`server/`** is the backend for **Railway**: Node 20+, Express 5, `pg`. Files: `src/app.js` (public API `POST /api/inquiry`, `GET /api/slots`, CORS, rate limit, spam trap, double-booking lock via a primary key, returns 409 `slot_taken`), `src/admin.js` (password dashboard at `/admin`: Upcoming meetings grouped by day with "Add to Google Calendar", Past meetings, Enquiries, Everything, status changes, CSV), `src/config.js` (all settings from env vars; the server refuses to start with weak secrets), `src/db.js` (Postgres schema, created on start), `src/mail.js` (email via **Resend HTTPS API**, because Railway blocks SMTP on normal plans), `src/index.js`.
- Setup guide for the owner: **`server/SETUP-RAILWAY.md`**. Variables list: `server/.env.example`. Real values live only in Railway Variables, never in git.
- When `BACKEND.url` is set (e.g. `https://api.etricks.co`), the site uses the backend, greys out booked times, and falls back to FormSubmit if the backend is down.
- If you change `BOOKING` days/slots in `data.js`, also set `BOOKING_DAYS` / `BOOKING_SLOTS` in Railway to match.
- Tests: `cd server && npm install && npm test` (17 tests on an in-memory Postgres, PGlite). Not covered by tests: the real `pg` driver against Railway Postgres and Resend email, which can only be checked once deployed. Local preview helper `server/.local-dev.mjs` is git-ignored.
- Lesson learned: browsers send `Origin: null` for form posts when `Referrer-Policy: no-referrer`; the dashboard handles that. Always click through the dashboard in a real browser after changing it.
- The earlier PHP/Hostinger backend was removed from the repo (still in git history before the Railway commit).

## 9. Security and SEO

- Security headers + strict CSP in **both** `vercel.json` and `public/_headers`. Keep them in sync. Adding any outside service (scripts, iframes, APIs such as Cal.com) needs a CSP change or it will be blocked. `connect-src` allows `formsubmit.co` and `api.etricks.co`. If the backend uses a `*.up.railway.app` address instead of `api.etricks.co`, add that exact host to both files.
- `public/.well-known/security.txt`, `robots.txt`, `sitemap.xml` (edit by hand), `site.webmanifest`, icons, share image `og.jpg`.
- Per-page title/description/canonical: `SEO` map + `useSeo` in `App.jsx`. Base meta and JSON-LD in `index.html`. URLs use `https://etricks.co` (no www).

## 10. Working tips on this machine (Windows)

- Shell is Git Bash. Heredocs containing apostrophes often fail; write a Python script with the Write tool and run it with `python -I`.
- In the browser preview, scroll with `window.__lenis.scrollTo(y, { immediate: true })`; images are lazy, so wait before checking them.
- The `Words` heading reveal watches its wrapper (`useInView`); keep that pattern if you build new headings.

## 11. Open items (as of 18 Dec 2026)

1. **The backend is deployed on Railway** at `https://api.etricks.co` (health check OK, DNS records at Namecheap, Railway plan allows one custom domain). After the site is pushed with `BACKEND.url` set, send one real test enquiry and one test booking on the live site, check them in `https://api.etricks.co/admin`, then delete the tests there.
2. Resend account + verified domain for email notifications (optional; the dashboard works without it).
3. Create the `hello@etricks.co` mailbox (Hostinger) and its MX/SPF records at Namecheap (do not touch the website A/CNAME records). Needed for FormSubmit activation and for receiving mail.
4. Primary domain: the owner was asked to make `etricks.co` primary in Vercel (and redirect `www` to it), to match the canonical URLs. Not confirmed.
5. Platform pages and results for Amazon, Shopify and Temu.
6. Hostinger shows "Connect domain": do **not** click it, it would point the domain away from Vercel.
7. Team `facts` arrays are empty (real experience details were never provided).
