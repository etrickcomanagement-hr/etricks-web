// Runs the real app against an in-memory Postgres (PGlite). Start with:  npm test
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { loadConfig, configProblems } from '../src/config.js'
import { ensureSchema } from '../src/db.js'
import { createApp } from '../src/app.js'

const PASSWORD = 'correct horse battery'
const env = {
  ADMIN_PASSWORD: PASSWORD, SESSION_SECRET: 's'.repeat(40), IP_SALT: 'salt'.repeat(6), DATABASE_URL: 'x',
  ALLOWED_ORIGINS: 'https://etricks.co,https://www.etricks.co',
  BOOKING_DAYS: '0,1,2,3,4,5,6', BOOKING_SLOTS: '10:00 AM,11:00 AM,2:00 AM,8:00 PM', MAX_DAYS_AHEAD: '45',
}
const cfg = loadConfig(env)
let db, server, base
const mails = []

before(async () => {
  db = new PGlite()
  await ensureSchema(db)
  const app = createApp({ db, cfg, sendMail: async (m) => { mails.push(m); return true } })
  server = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)) })
  base = 'http://127.0.0.1:' + server.address().port
})
after(async () => { server.close(); await db.close() })

const O = { Origin: 'https://etricks.co' }
const post = (path, body, headers = {}) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
const reset = () => db.query("UPDATE inquiries SET created_at = now() - interval '2 days'") // lets the next test message through the rate limit
const dayPlus = (n) => { const d = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date()) + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const DAY = dayPlus(3)
const good = { kind: 'contact', name: 'Ali Khan', email: 'ali@example.com', phone: '+92 300 1234567', message: 'I want help with my eBay store.' }
const book = { kind: 'booking', name: 'Sara', email: 'sara@example.com', day: DAY, time: '10:00 AM', message: 'Amazon help' }

test('config refuses weak or missing secrets', () => {
  assert.equal(configProblems(cfg).length, 0)
  assert.ok(configProblems(loadConfig({})).length >= 4)
  assert.ok(configProblems(loadConfig({ ...env, ADMIN_PASSWORD: 'short' })).some((p) => /ADMIN_PASSWORD/.test(p)))
})

test('CORS: preflight ok, foreign origin blocked', async () => {
  const pre = await fetch(base + '/api/inquiry', { method: 'OPTIONS', headers: { ...O, 'Access-Control-Request-Method': 'POST' } })
  assert.equal(pre.status, 204)
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://etricks.co')
  assert.equal((await post('/api/inquiry', good, { Origin: 'https://evil.example' })).status, 403)
})

test('contact message is saved and the team is emailed', async () => {
  const r = await post('/api/inquiry', good, O)
  assert.equal(r.status, 200)
  assert.equal((await r.json()).ok, true)
  await new Promise((ok) => setTimeout(ok, 50))
  assert.ok(mails.some((m) => /New enquiry from Ali Khan/.test(m.subject) && m.replyTo === 'ali@example.com'))
  assert.equal((await post('/api/inquiry', good, O)).status, 429, 'second message inside 20s is rate limited')
})

test('booking: saved, same time refused (409), other time ok, slots endpoint shows only times', async () => {
  await reset()
  assert.equal((await post('/api/inquiry', book, O)).status, 200)
  await reset()
  const dup = await post('/api/inquiry', { ...book, name: 'Someone Else', email: 'x@example.com' }, O)
  assert.equal(dup.status, 409)
  assert.equal((await dup.json()).error, 'slot_taken')
  await reset()
  assert.equal((await post('/api/inquiry', { ...book, time: '11:00 AM' }, O)).status, 200)
  const s = await fetch(base + '/api/slots?days=' + DAY + ',' + dayPlus(4), { headers: O })
  const j = await s.json()
  assert.deepEqual(j.taken[DAY].sort(), ['10:00 AM', '11:00 AM'])
  const text = JSON.stringify(j)
  assert.ok(!text.includes('Sara') && !text.includes('@'))
})

test('two bookings for the same time at once: only one wins', async () => {
  await reset()
  const day = dayPlus(5)
  const same = { ...book, day, time: '8:00 PM' }
  const results = await Promise.all([1, 2, 3, 4].map(async (i) => {
    await db.query("UPDATE inquiries SET created_at = now() - interval '2 days'")
    return (await post('/api/inquiry', { ...same, name: 'Racer ' + i, email: `r${i}@example.com` }, { ...O, 'X-Forwarded-For': `10.0.0.${i}` })).status
  }))
  assert.equal(results.filter((s) => s === 200).length, 1, JSON.stringify(results))
  assert.equal(results.filter((s) => s === 409 || s === 429).length, 3, JSON.stringify(results))
})

test('validation', async () => {
  const cases = [
    ['bad email', { ...good, email: 'nope' }], ['short name', { ...good, name: 'A' }], ['bad phone', { ...good, phone: 'abc' }],
    ['empty message', { ...good, message: '' }], ['3 links', { ...good, message: 'http://a.com http://b.com www.c.com buy' }],
    ['bad kind', { ...good, kind: 'admin' }], ['slot not offered', { ...book, day: dayPlus(6), time: '3:33 PM' }],
    ['past day', { ...book, day: '2020-01-01' }], ['far day', { ...book, day: '2099-01-01' }], ['garbage day', { ...book, day: '2026-13-45' }],
  ]
  for (const [name, body] of cases) {
    await reset()
    assert.equal((await post('/api/inquiry', body, O)).status, 422, name)
  }
})

test('spam trap, broken json, huge body, wrong method', async () => {
  await reset()
  const before = Number((await db.query('SELECT COUNT(*)::int n FROM inquiries')).rows[0].n)
  const hp = await post('/api/inquiry', { ...good, website: 'http://spam' }, O)
  assert.equal(hp.status, 200)
  assert.equal(Number((await db.query('SELECT COUNT(*)::int n FROM inquiries')).rows[0].n), before, 'nothing saved')
  assert.equal((await post('/api/inquiry', '{not json', O)).status, 422)
  assert.equal((await post('/api/inquiry', '[1,2]', O)).status, 422)
  assert.equal((await post('/api/inquiry', JSON.stringify({ x: 'x'.repeat(30000) }), O)).status, 413)
  assert.equal((await fetch(base + '/api/inquiry', { headers: O })).status, 404)
})

test('header injection and html in names are harmless', async () => {
  await reset()
  const r = await post('/api/inquiry', { ...good, name: 'Mallory\r\nBcc: x@y.z <script>alert(1)</script>', email: 'm@example.com' }, O)
  assert.equal(r.status, 200)
  await new Promise((ok) => setTimeout(ok, 50))
  const m = mails.at(-1)
  assert.ok(!/[\r\n]/.test(m.subject))
})

/* ---------- dashboard ---------- */
const form = (obj) => new URLSearchParams(obj).toString()
const adminPost = (path, body, cookie) => fetch(base + path, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(cookie ? { Cookie: cookie } : {}) }, body: form(body) })
let cookie, csrf

async function login() {
  const r = await adminPost('/admin/login', { password: PASSWORD })
  const c = r.headers.get('set-cookie')
  return { status: r.status, cookie: c && c.split(';')[0] }
}
const csrfFrom = (html) => /name="csrf" value="([0-9a-f]+)"/.exec(html)[1]

test('dashboard: needs a password; security headers; no forms without a session', async () => {
  const r = await fetch(base + '/admin', { redirect: 'manual' })
  const html = await r.text()
  assert.match(html, /Sign in to see/)
  assert.equal(r.headers.get('x-frame-options'), 'DENY')
  assert.match(r.headers.get('content-security-policy'), /default-src 'none'/)
  assert.equal((await fetch(base + '/admin/export', { redirect: 'manual' })).status, 303)
  assert.equal((await adminPost('/admin/action', { a: 'delete', id: 1, confirm: 'yes' })).status, 303)
  assert.equal(Number((await db.query('SELECT COUNT(*)::int n FROM inquiries WHERE id = 1')).rows[0].n), 1, 'not deleted without a session')
  assert.equal((await adminPost('/admin/login', { password: PASSWORD }, null)).headers.get('set-cookie').includes('HttpOnly'), true)
})

test('dashboard: login throttle after 5 wrong tries, then the right password works after reset', async () => {
  for (let i = 0; i < 5; i++) await adminPost('/admin/login', { password: 'wrong-password-' + i })
  const blocked = await adminPost('/admin/login', { password: PASSWORD })
  assert.match(await blocked.text(), /Too many attempts/)
  await db.query('DELETE FROM login_attempts')
  const ok = await login()
  assert.equal(ok.status, 303)
  cookie = ok.cookie
  assert.ok(cookie.startsWith('et_admin='))
})

test('dashboard: upcoming meetings show the booking, with calendar link; HTML is escaped', async () => {
  const html = await (await fetch(base + '/admin', { headers: { Cookie: cookie } })).text()
  assert.match(html, /Upcoming meetings/)
  assert.match(html, /Sara/)
  assert.match(html, /calendar\.google\.com/)
  assert.ok(!html.includes('<script>alert'), 'script tags are escaped')
  csrf = csrfFrom(html)
  const tampered = cookie.slice(0, -3) + 'abc'
  assert.match(await (await fetch(base + '/admin', { headers: { Cookie: tampered } })).text(), /Sign in to see/)
})

test('dashboard: after-midnight slots sort last and use the next calendar date', async () => {
  await reset()
  const day = dayPlus(7)
  await post('/api/inquiry', { ...book, day, time: '2:00 AM', name: 'Night Owl', email: 'n@example.com' }, O)
  await reset()
  await post('/api/inquiry', { ...book, day, time: '10:00 AM', name: 'Morning Person', email: 'mp@example.com' }, O)
  const html = await (await fetch(base + '/admin', { headers: { Cookie: cookie } })).text()
  assert.ok(html.indexOf('Morning Person') < html.indexOf('Night Owl'))
  assert.match(html, /after midnight/)
  assert.ok(html.includes(dayPlus(8).replaceAll('-', '') + 'T020000'), 'calendar date is the next morning')
})

test('dashboard: actions need the csrf token; cancelling frees the time; delete asks first', async () => {
  const id = Number((await db.query("SELECT id FROM inquiries WHERE name = 'Sara'")).rows[0].id)
  assert.equal((await adminPost('/admin/action', { a: 'status', id, status: 'cancelled' }, cookie)).status, 400)
  const ok = await adminPost('/admin/action', { csrf, a: 'status', id, status: 'cancelled', back: '/admin' }, cookie)
  assert.equal(ok.status, 303)
  const taken = (await (await fetch(base + '/api/slots?days=' + DAY, { headers: O })).json()).taken[DAY] || []
  assert.ok(!taken.includes('10:00 AM'), 'the time is free again')
  await reset()
  assert.equal((await post('/api/inquiry', { ...book, name: 'Third Person', email: 't@example.com' }, O)).status, 200, 'freed time can be booked again')

  const ask = await fetch(base + '/admin/delete?id=' + id, { headers: { Cookie: cookie }, redirect: 'manual' })
  assert.match(await ask.text(), /Delete this for good/)
  assert.equal((await adminPost('/admin/action', { csrf, a: 'delete', id }, cookie)).status, 303)
  assert.equal(Number((await db.query('SELECT COUNT(*)::int n FROM inquiries WHERE id = $1', [id])).rows[0].n), 1, 'no delete without confirm=yes')
  await adminPost('/admin/action', { csrf, a: 'delete', id, confirm: 'yes' }, cookie)
  assert.equal(Number((await db.query('SELECT COUNT(*)::int n FROM inquiries WHERE id = $1', [id])).rows[0].n), 0)
  const evil = await adminPost('/admin/action', { csrf, a: 'status', id: 9999, status: 'done', back: 'https://evil.example' }, cookie)
  assert.equal(evil.headers.get('location'), '/admin', 'redirect target is limited to /admin')
})

test('dashboard: other cities cannot post (Origin check) and views/filters work', async () => {
  const cross = await fetch(base + '/admin/action', { method: 'POST', redirect: 'manual', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie }, body: form({ csrf, a: 'status', id: 1, status: 'done' }) })
  assert.equal(cross.status, 403)
  for (const v of ['past', 'enquiries', 'all']) assert.equal((await fetch(base + '/admin?view=' + v, { headers: { Cookie: cookie } })).status, 200, v)
  const enq = await (await fetch(base + '/admin?view=enquiries', { headers: { Cookie: cookie } })).text()
  assert.match(enq, /Ali Khan/)
  assert.ok(!/Third Person/.test(enq))
})

test('dashboard: forms sent with Origin "null" (strict referrer policy) work, a malformed Origin is refused, not a crash', async () => {
  const withOrigin = (origin, body, ck) => fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form(body) })
  await db.query('DELETE FROM login_attempts')
  const ok = await withOrigin('null', { password: PASSWORD })
  assert.equal(ok.status, 303)
  assert.match(ok.headers.get('set-cookie'), /et_admin=/)
  assert.equal((await withOrigin('not a url', { password: PASSWORD })).status, 403)
  assert.equal((await withOrigin('https://evil.example', { password: PASSWORD })).status, 403)
})

test('dashboard: CSV export works and neutralises formulas', async () => {
  await reset()
  await post('/api/inquiry', { kind: 'contact', name: '=cmd|calc', email: 'csv@example.com', message: '=HYPERLINK("http://x")' }, O)
  const r = await fetch(base + '/admin/export', { headers: { Cookie: cookie } })
  assert.match(r.headers.get('content-type'), /text\/csv/)
  const csv = await r.text()
  assert.ok(csv.includes('"\'=cmd|calc"') && !csv.includes(',"=cmd'))
})

test('dashboard: sign out clears the session', async () => {
  const r = await adminPost('/admin/logout', {}, cookie)
  assert.match(r.headers.get('set-cookie'), /Max-Age=0/)
})
