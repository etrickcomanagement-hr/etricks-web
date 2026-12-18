import crypto from 'node:crypto'
import express from 'express'
import { adminRouter } from './admin.js'

export const todayPkt = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date()) // YYYY-MM-DD

const ipHashFor = (cfg, req) => crypto.createHash('sha256').update((req.ip || '0.0.0.0') + '|' + cfg.ipSalt).digest('hex')
const clean = (v, max) => String(v ?? '').trim().slice(0, max)
const stripLines = (s) => String(s).replace(/[\r\n\0]+/g, ' ').trim()

export function createApp({ db, cfg, sendMail }) {
  const app = express()
  app.set('trust proxy', 1) // Railway puts one proxy in front of the app
  app.disable('x-powered-by')
  app.locals.ipHashFor = (req) => ipHashFor(cfg, req)

  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000' })
    next()
  })

  app.get('/', (req, res) => res.type('text').send('eTricks API'))
  app.get('/health', (req, res) => res.json({ ok: true }))
  app.get('/robots.txt', (req, res) => res.type('text').send('User-agent: *\nDisallow: /\n'))

  /* ---------- the public API: only the real website may call it from a browser ---------- */
  const api = express.Router()
  api.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', Vary: 'Origin' })
    const origin = req.get('Origin')
    if (origin) {
      if (!cfg.allowedOrigins.includes(origin)) return res.status(403).json({ ok: false, error: 'origin_not_allowed' })
      res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' })
      if (req.method === 'OPTIONS') return res.sendStatus(204)
    }
    next()
  })

  // GET /api/slots?days=2026-12-01,2026-12-02 : times already booked. Dates and times only, no personal details.
  api.get('/slots', async (req, res) => {
    const days = [...new Set(String(req.query.days || '').split(',').map((d) => d.trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].slice(0, 31)
    if (!days.length) return res.json({ ok: true, taken: {} })
    const { rows } = await db.query('SELECT slot_day, slot_time FROM slots_taken WHERE slot_day = ANY($1::text[])', [days])
    const taken = {}
    for (const r of rows) (taken[r.slot_day] ||= []).push(r.slot_time)
    res.json({ ok: true, taken })
  })

  // POST /api/inquiry : saves a contact message or a call booking.
  api.post('/inquiry', express.json({ limit: '20kb', type: '*/*' }), async (req, res) => {
    const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : null
    if (!b) return res.status(422).json({ ok: false, error: 'invalid' })
    if (b.website) return res.json({ ok: true }) // spam trap: bots fill the hidden field

    const kind = clean(b.kind, 10)
    const name = clean(b.name, 80)
    const email = clean(b.email, 120)
    const phone = clean(b.phone, 25)
    const message = clean(b.message, 2000)
    let day = clean(b.day, 10)
    let time = clean(b.time, 10)
    const bad = (field) => res.status(422).json({ ok: false, error: 'invalid', field })

    if (!['contact', 'booking'].includes(kind)) return bad('kind')
    if (name.length < 2) return bad('name')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return bad('email')
    if (phone && !/^[0-9+() \-]{6,25}$/.test(phone)) return bad('phone')
    if (kind === 'contact' && message.length < 5) return bad('message')
    if ((message.match(/https?:\/\/|www\./gi) || []).length > 2) return bad('message') // links are the most common spam sign

    if (kind === 'booking') {
      const bk = cfg.booking
      const d = new Date(day + 'T00:00:00Z')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== day) return bad('day')
      const today = new Date(todayPkt() + 'T00:00:00Z')
      const diff = Math.round((d - today) / 86400000)
      if (diff < -1 || diff > bk.maxDaysAhead) return bad('day')
      if (!bk.days.includes(d.getUTCDay())) return bad('day')
      if (!bk.slots.includes(time)) return bad('time')
    } else {
      day = time = ''
    }

    // rate limit: one message per 20 seconds and 6 per hour, per visitor
    const ip = ipHashFor(cfg, req)
    const count = async (secs) => Number((await db.query("SELECT COUNT(*)::int AS n FROM inquiries WHERE ip_hash = $1 AND created_at > now() - ($2 || ' seconds')::interval", [ip, String(secs)])).rows[0].n)
    if ((await count(20)) >= 1 || (await count(3600)) >= 6) return res.status(429).json({ ok: false, error: 'rate_limited' })

    // 1) take the time first: the primary key makes sure only one person gets it
    if (kind === 'booking') {
      const lock = await db.query('INSERT INTO slots_taken (slot_day, slot_time, inquiry_id) VALUES ($1, $2, 0) ON CONFLICT DO NOTHING RETURNING slot_day', [day, time])
      if (!lock.rows.length) return res.status(409).json({ ok: false, error: 'slot_taken' })
    }
    // 2) save the enquiry
    let id
    try {
      const ins = await db.query(
        `INSERT INTO inquiries (kind, name, email, phone, message, slot_day, slot_time, ip_hash, user_agent)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [kind, name, email, phone || null, message || null, day || null, time || null, ip, clean(req.get('User-Agent'), 255) || null])
      id = ins.rows[0].id
      if (kind === 'booking') await db.query('UPDATE slots_taken SET inquiry_id = $1 WHERE slot_day = $2 AND slot_time = $3', [id, day, time])
    } catch (e) {
      console.error('save failed:', e.message)
      if (kind === 'booking') await db.query('DELETE FROM slots_taken WHERE slot_day = $1 AND slot_time = $2 AND inquiry_id = 0', [day, time]).catch(() => {})
      return res.status(500).json({ ok: false, error: 'server' })
    }
    res.json({ ok: true, id })

    // 3) tell the team. The enquiry is already safe in the database, so a mail problem changes nothing for the visitor.
    const label = kind === 'booking' ? `Call request: ${day}, ${time} PKT (${name})` : `New enquiry from ${name}`
    const text = `${label}\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n`
      + (kind === 'booking' ? `Preferred day: ${day}\nPreferred time: ${time} (Pakistan time)\n` : '')
      + `\nMessage:\n${message || 'No message'}\n\nOpen the dashboard to reply or mark it done.\n`
    sendMail({ to: cfg.notifyEmail, subject: stripLines(label), text, replyTo: email }).catch(() => {})
    if (kind === 'booking' && cfg.confirmToVisitor) {
      sendMail({ to: email, subject: 'We received your call request | eTricks', text: `Hi ${name},\n\nThank you. We received your request for ${day} at ${time} (Pakistan time).\nWe will confirm it by email or WhatsApp shortly.\n\neTricks\n` }).catch(() => {})
    }
  })
  app.use('/api', api)

  /* ---------- the dashboard ---------- */
  app.use('/admin', adminRouter({ db, cfg }))

  // errors: never leak details
  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
      return res.status(err.type === 'entity.too.large' ? 413 : 422).json({ ok: false, error: err.type === 'entity.too.large' ? 'too_large' : 'invalid' })
    }
    console.error('error:', err.message)
    res.status(500).json({ ok: false, error: 'server' })
  })
  app.use((req, res) => res.status(404).json({ ok: false, error: 'not_found' }))
  return app
}
