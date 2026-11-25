# eTricks backend: setup on Hostinger

This small PHP backend saves every enquiry and call booking in a database, emails the team,
stops two people booking the same time, and gives you a password-protected inbox.
Until it is set up, the website keeps using FormSubmit. Nothing breaks.

## 1. Before you start
- Create the mailbox `hello@etricks.co` in Hostinger (Emails) and add the email DNS records (MX, SPF) at Namecheap.

## 2. Create the database
hPanel > Databases > Management > create a new database + user. Write down the three names and the password.

## 3. Create the subdomain `api.etricks.co`
1. hPanel > Domains > Subdomains > create `api`.
2. Namecheap > Domain List > Manage > Advanced DNS > add an **A record**: Host `api`, Value = your Hostinger server IP (hPanel > Hosting > Dashboard shows it).
3. Wait until `https://api.etricks.co` opens (Hostinger issues the SSL certificate by itself).

## 4. Upload the files
1. hPanel > Files > File Manager > open the `api` subdomain folder.
2. Upload everything from the `backend` folder into it (`inquiry.php`, `slots.php`, `admin.php`, `.htaccess`, the `lib` folder, `config.sample.php`).
3. Rename `config.sample.php` to `config.php` and fill it in (database details, two long random texts).
   **Never put config.php on GitHub.**

## 5. Choose your inbox password
Open `https://api.etricks.co/admin.php`. The first time it asks for the `setup_token` from config.php, then you choose a password (12+ characters).
Forgot it? Delete `data/admin.hash.php` in File Manager and open admin.php again.

## 6. Check it works
- `https://api.etricks.co/slots.php?days=2026-12-01` should show `{"ok":true,"taken":{}}`.

## 7. Switch the website to it
In `src/data.js` set `BACKEND = { url: 'https://api.etricks.co' }` (or set `VITE_BACKEND_URL` in Vercel), push, and wait for Vercel.
Then send one test enquiry and one test booking from the live site and look for them in the inbox and in `hello@etricks.co`.

## Good to know
- If the backend is ever down, the site falls back to FormSubmit, so no message is lost.
- If you change the booking days or times in `src/data.js`, change `booking` in config.php to match.
- Hostinger makes daily backups. You can also press "Download CSV" in the inbox.
- PHP 8.1 or newer is needed (Hostinger: Advanced > PHP Configuration).
