# eTricks backend on Railway

This small Node.js server saves every enquiry and call booking in a Postgres database,
stops two people booking the same time, and has a password-protected dashboard that shows
**upcoming meetings**, past meetings, enquiries and a CSV download.

Until it is set up, the website keeps using FormSubmit. Nothing breaks.

## 1. Create the project on Railway
1. railway.com > New Project > **Deploy from GitHub repo** > pick `etricks-web`.
2. Open the new service > **Settings** > **Root Directory** = `server`.
3. In the same project: **+ New** > **Database** > **Add PostgreSQL**.

## 2. Variables (service > Variables)
Use `server/.env.example` as the list. At minimum:
| Name | Value |
|---|---|
| `DATABASE_URL` | click "Add Variable Reference" and pick the Postgres `DATABASE_URL` |
| `ADMIN_PASSWORD` | your dashboard password, 12+ characters |
| `SESSION_SECRET` | 40+ random letters and numbers |
| `IP_SALT` | another random text, 16+ characters |
| `ALLOWED_ORIGINS` | `https://etricks.co,https://www.etricks.co` |

The server refuses to start if a secret is missing or too short, and the deploy log says which one.

## 3. Give it an address
Service > Settings > Networking:
- **Custom domain** `api.etricks.co` (recommended). Railway shows a CNAME (and sometimes a TXT) record: add it at Namecheap > Advanced DNS.
- or **Generate domain** for a `*.up.railway.app` address (the website's security policy in `vercel.json` and `public/_headers` must then allow that exact address).

Check: `https://<address>/health` shows `{"ok":true}`.

## 4. Open the dashboard
`https://<address>/admin` > sign in with `ADMIN_PASSWORD`.
Tabs: Upcoming meetings (grouped by day, with "Add to Google Calendar"), Past meetings, Enquiries, Everything. Each item can be marked confirmed / done / no show / cancelled. Cancelling a call makes that time free again.

## 5. Connect the website
In `src/data.js`: `BACKEND = { url: 'https://api.etricks.co' }` (or set `VITE_BACKEND_URL` in Vercel). Push, wait for Vercel, then send one test enquiry and one test booking from the live site and look for them in the dashboard.

## 6. Email notifications (optional)
Railway blocks normal SMTP on its standard plans, so the server uses **Resend** (HTTPS). Create a free Resend account, verify the domain `etricks.co` (DNS records at Namecheap), make an API key, then add `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM`. Without these the dashboard still shows everything; only the email is skipped.

## Good to know
- If the backend is ever down, the site falls back to FormSubmit, so no message is lost.
- If you change booking days or times in `src/data.js`, set `BOOKING_DAYS` / `BOOKING_SLOTS` in Railway to match.
- Tests: `cd server && npm install && npm test` (uses an in-memory Postgres, no setup).
- Railway Postgres has backups on paid plans; also use "Download CSV" now and then.
