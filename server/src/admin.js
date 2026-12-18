// The dashboard: upcoming meetings, past meetings, enquiries, everything. Password protected, no JavaScript needed.
import crypto from 'node:crypto'
import express from 'express'

const PKT = 'Asia/Karachi'
const todayPkt = () => new Intl.DateTimeFormat('en-CA', { timeZone: PKT }).format(new Date())
const BOOKING_STATUSES = ['new', 'confirmed', 'done', 'no_show', 'cancelled', 'spam']
const CONTACT_STATUSES = ['new', 'contacted', 'done', 'spam']
const ALL_STATUSES = [...new Set([...BOOKING_STATUSES, ...CONTACT_STATUSES])]
const FREES_SLOT = ['cancelled', 'spam']
const PER_PAGE = 40

const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const label = (s) => ({ no_show: 'No show' }[s] || s.charAt(0).toUpperCase() + s.slice(1))
const sha = (s) => crypto.createHash('sha256').update(s).digest()
const sameText = (a, b) => crypto.timingSafeEqual(sha(String(a)), sha(String(b)))

/* ---------- time helpers: slots are written like "10:00 AM" in Pakistan time ---------- */
function slotParts(time) {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time || '')
  if (!m) return null
  const hour = (Number(m[1]) % 12) + (m[3] === 'PM' ? 12 : 0)
  return { hour, minute: Number(m[2]) }
}
// 12 AM to 5 AM slots belong to the early morning AFTER the chosen day, so they sort last and use the next date.
const lateNight = (time) => { const p = slotParts(time); return !!p && p.hour < 6 }
const sortKey = (time) => { const p = slotParts(time); return p ? (p.hour + (p.hour < 6 ? 24 : 0)) * 60 + p.minute : 9999 }
const addDays = (day, n) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const fmtDay = (day, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(day + 'T00:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' })
const fmtWhen = (d) => new Date(d).toLocaleString('en-GB', { timeZone: PKT, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

function calendarLink(r) {
  const p = slotParts(r.slot_time)
  if (!p) return ''
  const day = lateNight(r.slot_time) ? addDays(r.slot_day, 1) : r.slot_day
  const pad = (n) => String(n).padStart(2, '0')
  const start = day.replaceAll('-', '') + 'T' + pad(p.hour) + pad(p.minute) + '00'
  const endMin = p.hour * 60 + p.minute + 30
  const endDay = endMin >= 1440 ? addDays(day, 1) : day
  const end = endDay.replaceAll('-', '') + 'T' + pad(Math.floor((endMin % 1440) / 60)) + pad(endMin % 60) + '00'
  const q = new URLSearchParams({ action: 'TEMPLATE', text: 'eTricks call: ' + r.name, dates: start + '/' + end, ctz: PKT, details: `Email: ${r.email}\nPhone: ${r.phone || '-'}\n\n${r.message || ''}` })
  return 'https://calendar.google.com/calendar/render?' + q
}

/* ---------- page layout ---------- */
const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#070807;color:#eceee6;font:16px/1.5 system-ui,Segoe UI,Roboto,sans-serif;padding:20px}
.wrap{max-width:1000px;margin:0 auto}h1{font-size:1.6rem;margin:0 0 4px}h2{font-size:1.05rem;margin:26px 0 10px;color:#b6ff00;letter-spacing:.02em}a{color:#b6ff00}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}
.tab{padding:9px 16px;border-radius:999px;border:1px solid #333a2c;color:#eceee6;text-decoration:none;font-size:.95rem}
.tab.on{background:#b6ff00;color:#050505;border-color:#b6ff00;font-weight:600}.tab small{opacity:.7;margin-left:6px}
.card{background:#101210;border:1px solid #262a22;border-radius:16px;padding:16px 18px;margin-bottom:12px}
.card.soon{border-color:#b6ff00}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
input,select,button{font:inherit;color:#eceee6;background:#0b0c0a;border:1px solid #333a2c;border-radius:10px;padding:9px 12px}
button,.btn{background:#b6ff00;color:#050505;border:0;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block;padding:9px 16px;border-radius:999px}
button.ghost,.btn.ghost{background:none;color:#eceee6;border:1px solid #333a2c}button.danger,.btn.danger{background:#ff5a5a;color:#fff}
.pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.78rem;border:1px solid #333a2c;color:#c4c8bb}
.pill.new{background:#b6ff00;color:#050505;border-color:#b6ff00}.pill.confirmed{border-color:#b6ff00;color:#b6ff00}.pill.late{border-color:#ffb020;color:#ffb020}
.time{font-size:1.35rem;font-weight:600;letter-spacing:-.02em}.meta{color:#8f9488;font-size:.88rem}.msg{white-space:pre-wrap;margin:10px 0;color:#d6dacc}
.err{color:#ff8a8a}.ok{color:#b6ff00}form.inline{display:inline}`

function page(title, body, status = 200) {
  return { status, html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
    + `<title>${h(title)} | eTricks dashboard</title><style>${CSS}</style></head><body><div class="wrap">${body}</div></body></html>` }
}

/* ---------- sessions: a signed cookie, 2 hours, no server memory needed ---------- */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const sign = (cfg, p) => crypto.createHmac('sha256', cfg.sessionSecret).update(p).digest('base64url')
function readSession(cfg, req) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith('et_admin='))
  if (!raw) return null
  const [p, s] = raw.slice(9).split('.')
  if (!p || !s || !sameText(sign(cfg, p), s)) return null
  try {
    const d = JSON.parse(Buffer.from(p, 'base64url').toString())
    return d.exp > Date.now() && typeof d.csrf === 'string' ? d : null
  } catch { return null }
}
function setSession(cfg, req, res) {
  const csrf = crypto.randomBytes(24).toString('hex')
  const p = b64({ exp: Date.now() + 2 * 3600 * 1000, csrf })
  res.append('Set-Cookie', `et_admin=${p}.${sign(cfg, p)}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=7200${req.secure ? '; Secure' : ''}`)
  return csrf
}

/* ---------- the router ---------- */
export function adminRouter({ db, cfg }) {
  const r = express.Router()
  const ipHash = (req) => crypto.createHash('sha256').update((req.ip || '0.0.0.0') + '|' + cfg.ipSalt).digest('hex')

  r.use((req, res, next) => {
    res.set({
      'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex, nofollow',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    })
    // browsers always send Origin on cross-site posts: only accept our own address
    // ('null' is what browsers send for form posts under a strict referrer policy; the cookie is SameSite=Strict and actions need a token anyway)
    const origin = req.get('Origin')
    if (req.method === 'POST' && origin && origin !== 'null') {
      let same = false
      try { same = new URL(origin).host === req.get('host') } catch { /* malformed Origin */ }
      if (!same) return res.status(403).type('text').send('Forbidden')
    }
    next()
  })
  const send = (res, p) => res.status(p.status).type('html').send(p.html)

  const loginPage = (msg = '') => page('Sign in', '<div class="card"><h1>eTricks dashboard</h1><p class="meta">Sign in to see call bookings and enquiries.</p>'
    + (msg ? `<p class="err">${h(msg)}</p>` : '')
    + '<form method="post" action="/admin/login" class="row"><input name="password" type="password" placeholder="Password" autocomplete="current-password" required autofocus><button>Sign in</button></form></div>')

  r.post('/login', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res) => {
    const ip = ipHash(req)
    const tries = Number((await db.query("SELECT COUNT(*)::int AS n FROM login_attempts WHERE ip_hash = $1 AND at_time > now() - interval '15 minutes'", [ip])).rows[0].n)
    if (tries >= 5) return send(res, loginPage('Too many attempts. Please wait 15 minutes.'))
    if (sameText(req.body.password ?? '', cfg.adminPassword)) {
      setSession(cfg, req, res)
      return res.redirect(303, '/admin')
    }
    await db.query('INSERT INTO login_attempts (ip_hash) VALUES ($1)', [ip])
    await new Promise((ok) => setTimeout(ok, 600))
    send(res, loginPage('Wrong password.'))
  })

  // everything below needs a valid session
  r.use((req, res, next) => {
    const s = readSession(cfg, req)
    if (!s) {
      if (req.method === 'GET' && req.path === '/') return send(res, loginPage())
      return res.redirect(303, '/admin')
    }
    req.session = s
    next()
  })

  r.post('/logout', (req, res) => {
    res.append('Set-Cookie', 'et_admin=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0')
    res.redirect(303, '/admin')
  })

  const back = (v) => (typeof v === 'string' && /^\/admin(\?[\w=&.%-]*)?$/.test(v) ? v : '/admin')

  r.post('/action', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res) => {
    const b = req.body
    if (!sameText(b.csrf ?? '', req.session.csrf)) return send(res, page('Error', '<div class="card err">The page expired. Go back and try again.</div>', 400))
    const id = Number.parseInt(b.id, 10)
    if (!(id > 0)) return res.redirect(303, back(b.back))
    if (b.a === 'status' && ALL_STATUSES.includes(b.status)) {
      await db.query('UPDATE inquiries SET status = $1 WHERE id = $2', [b.status, id])
      if (FREES_SLOT.includes(b.status)) await db.query('DELETE FROM slots_taken WHERE inquiry_id = $1', [id]) // the time becomes free again
    } else if (b.a === 'delete' && b.confirm === 'yes') {
      await db.query('DELETE FROM slots_taken WHERE inquiry_id = $1', [id])
      await db.query('DELETE FROM inquiries WHERE id = $1', [id])
    }
    res.redirect(303, back(b.back))
  })

  // "Delete" asks first, on its own page (the dashboard has no JavaScript)
  r.get('/delete', async (req, res) => {
    const id = Number.parseInt(req.query.id, 10)
    const row = id > 0 ? (await db.query('SELECT id, name, kind, slot_day, slot_time FROM inquiries WHERE id = $1', [id])).rows[0] : null
    if (!row) return res.redirect(303, '/admin')
    send(res, page('Delete', `<div class="card"><h1>Delete this for good?</h1><p>${h(row.name)} · ${row.kind === 'booking' ? 'call on ' + h(row.slot_day + ' at ' + row.slot_time) : 'enquiry'}</p>`
      + `<form method="post" action="/admin/action" class="row"><input type="hidden" name="csrf" value="${h(req.session.csrf)}"><input type="hidden" name="id" value="${row.id}"><input type="hidden" name="a" value="delete"><input type="hidden" name="confirm" value="yes"><input type="hidden" name="back" value="${h(back(req.query.back))}">`
      + `<button class="danger">Yes, delete</button><a class="btn ghost" href="${h(back(req.query.back))}">Keep it</a></form></div>`))
  })

  /* ---------- list pages ---------- */
  function card(row, ctx) {
    const booking = row.kind === 'booking'
    const soon = booking && row.slot_day === ctx.today && !['done', 'cancelled', 'spam', 'no_show'].includes(row.status)
    let html = `<div class="card${soon ? ' soon' : ''}"><div class="row">`
    if (booking) html += `<span class="time">${h(row.slot_time)}</span>` + (lateNight(row.slot_time) ? '<span class="pill late">after midnight</span>' : '')
    html += `<b>${h(row.name)}</b><span class="pill">${booking ? 'Call' : 'Enquiry'}</span><span class="pill ${h(row.status)}">${h(label(row.status))}</span>`
    html += `<span class="meta">#${row.id} · sent ${h(fmtWhen(row.created_at))}</span></div>`
    if (booking && ctx.showDay) html += `<div class="ok" style="margin-top:6px">${h(fmtDay(row.slot_day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} (Pakistan time)</div>`
    html += `<div class="meta" style="margin-top:6px"><a href="mailto:${h(row.email)}">${h(row.email)}</a>`
    const wa = String(row.phone || '').replace(/\D+/g, '')
    if (row.phone) html += ` · <a href="https://wa.me/${h(wa)}">${h(row.phone)}</a>`
    const cal = booking ? calendarLink(row) : ''
    if (cal) html += ` · <a href="${h(cal)}" target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>`
    html += '</div>'
    if (row.message) html += `<div class="msg">${h(row.message)}</div>`
    const opts = booking ? BOOKING_STATUSES : CONTACT_STATUSES
    html += `<form method="post" action="/admin/action" class="row" style="margin-top:8px"><input type="hidden" name="csrf" value="${h(ctx.csrf)}"><input type="hidden" name="id" value="${row.id}"><input type="hidden" name="back" value="${h(ctx.here)}">`
      + '<select name="status">' + opts.map((s) => `<option value="${s}"${row.status === s ? ' selected' : ''}>${h(label(s))}</option>`).join('') + '</select>'
      + `<button name="a" value="status" class="ghost">Update</button><a class="btn danger" href="/admin/delete?id=${row.id}&amp;back=${encodeURIComponent(ctx.here)}">Delete</a></form></div>`
    return html
  }

  r.get('/', async (req, res) => {
    const today = todayPkt()
    const view = ['upcoming', 'past', 'enquiries', 'all'].includes(req.query.view) ? req.query.view : 'upcoming'
    const fs = ALL_STATUSES.includes(req.query.status) ? req.query.status : ''
    const pg = Math.max(1, Number.parseInt(req.query.p, 10) || 1)
    const counts = (await db.query(
      `SELECT COUNT(*) FILTER (WHERE kind = 'booking' AND slot_day >= $1 AND status NOT IN ('cancelled','spam','done','no_show'))::int AS upcoming,
              COUNT(*) FILTER (WHERE status = 'new')::int AS fresh,
              COUNT(*) FILTER (WHERE kind = 'contact' AND status = 'new')::int AS enq_new FROM inquiries`, [today])).rows[0]
    const here = '/admin' + (view === 'upcoming' ? '' : '?view=' + view)
    const ctx = { today, csrf: req.session.csrf, here }
    let body = ''

    if (view === 'upcoming') {
      const { rows } = await db.query("SELECT * FROM inquiries WHERE kind = 'booking' AND slot_day >= $1 AND status NOT IN ('cancelled','spam') ORDER BY slot_day", [today])
      rows.sort((a, b) => a.slot_day.localeCompare(b.slot_day) || sortKey(a.slot_time) - sortKey(b.slot_time))
      const byDay = new Map()
      for (const x of rows) (byDay.get(x.slot_day) || byDay.set(x.slot_day, []).get(x.slot_day)).push(x)
      body += '<h1>Upcoming meetings</h1><div class="meta">Call bookings from today onward, in Pakistan time.</div>'
      if (!rows.length) body += '<div class="card meta" style="margin-top:14px">No upcoming meetings yet.</div>'
      for (const [day, list] of byDay) {
        const tag = day === today ? ' · Today' : day === addDays(today, 1) ? ' · Tomorrow' : ''
        body += `<h2>${h(fmtDay(day, { weekday: 'long', day: 'numeric', month: 'long' }))}${tag} (${list.length})</h2>` + list.map((x) => card(x, { ...ctx, showDay: false })).join('')
      }
    } else {
      const where = []; const args = []
      if (view === 'past') { args.push(today); where.push("kind = 'booking' AND slot_day < $" + args.length) }
      if (view === 'enquiries') where.push("kind = 'contact'")
      if (fs) { args.push(fs); where.push('status = $' + args.length) }
      const w = where.length ? 'WHERE ' + where.join(' AND ') : ''
      const total = Number((await db.query(`SELECT COUNT(*)::int AS n FROM inquiries ${w}`, args)).rows[0].n)
      const order = view === 'past' ? 'slot_day DESC, id DESC' : 'id DESC'
      const rows = (await db.query(`SELECT * FROM inquiries ${w} ORDER BY ${order} LIMIT ${PER_PAGE} OFFSET ${(pg - 1) * PER_PAGE}`, args)).rows
      const titles = { past: 'Past meetings', enquiries: 'Enquiries', all: 'Everything' }
      body += `<h1>${titles[view]}</h1><div class="meta">${total} shown · times in Pakistan time</div>`
      body += '<div class="row" style="margin:12px 0"><span class="meta">Status:</span>'
        + ['', ...ALL_STATUSES].map((s) => `<a class="pill${fs === s ? ' new' : ''}" href="/admin?view=${view}${s ? '&amp;status=' + s : ''}">${s ? h(label(s)) : 'Any'}</a>`).join('') + '</div>'
      if (!rows.length) body += '<div class="card meta">Nothing here.</div>'
      const hereP = '/admin?view=' + view + (fs ? '&status=' + fs : '') + (pg > 1 ? '&p=' + pg : '')
      body += rows.map((x) => card(x, { ...ctx, here: hereP, showDay: true })).join('')
      const pages = Math.ceil(total / PER_PAGE)
      if (pages > 1) {
        const q = (p) => `/admin?view=${view}${fs ? '&amp;status=' + fs : ''}&amp;p=${p}`
        body += '<div class="row">' + (pg > 1 ? `<a class="btn ghost" href="${q(pg - 1)}">← Newer</a>` : '') + `<span class="meta">Page ${pg} of ${pages}</span>` + (pg < pages ? `<a class="btn ghost" href="${q(pg + 1)}">Older →</a>` : '') + '</div>'
      }
    }

    const tab = (v, text, n) => `<a class="tab${view === v ? ' on' : ''}" href="/admin${v === 'upcoming' ? '' : '?view=' + v}">${text}${n ? `<small>${n}</small>` : ''}</a>`
    const head = '<div class="top"><div class="meta">eTricks dashboard</div><div class="row"><a class="btn ghost" href="/admin/export">Download CSV</a>'
      + '<form method="post" action="/admin/logout" class="inline"><button class="ghost">Sign out</button></form></div></div>'
      + '<div class="tabs">' + tab('upcoming', 'Upcoming meetings', counts.upcoming) + tab('past', 'Past meetings') + tab('enquiries', 'Enquiries', counts.enq_new) + tab('all', 'Everything', counts.fresh) + '</div>'
    send(res, page(view === 'upcoming' ? 'Meetings' : label(view), head + body))
  })

  // CSV for Excel / Google Sheets. Cells starting with = + - @ are neutralised so they cannot run as formulas.
  r.get('/export', async (req, res) => {
    const { rows } = await db.query('SELECT id, created_at, kind, status, name, email, phone, slot_day, slot_time, message FROM inquiries ORDER BY id DESC')
    const cell = (v) => {
      let s = v instanceof Date ? v.toISOString() : String(v ?? '')
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
      return '"' + s.replaceAll('"', '""') + '"'
    }
    const head = ['ID', 'Received (UTC)', 'Type', 'Status', 'Name', 'Email', 'Phone', 'Day', 'Time (PKT)', 'Message']
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="etricks-inquiries-${todayPkt()}.csv"` })
    res.send('﻿' + [head.map(cell).join(','), ...rows.map((x) => Object.values(x).map(cell).join(','))].join('\r\n'))
  })

  return r
}
