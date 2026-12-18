// All settings come from environment variables (set them in Railway > Variables). Nothing secret lives in the code.
const DEFAULT_SLOTS = ['10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM',
  '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM', '1:00 AM', '2:00 AM']

const list = (v, d) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : d)

export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT) || 3000,
    databaseUrl: env.DATABASE_URL || '',
    pgSsl: env.PGSSL === 'true',
    // Websites that may call the API from a browser.
    allowedOrigins: list(env.ALLOWED_ORIGINS, ['https://etricks.co', 'https://www.etricks.co']),
    adminPassword: env.ADMIN_PASSWORD || '',
    sessionSecret: env.SESSION_SECRET || '',
    ipSalt: env.IP_SALT || '',
    // Email through Resend (Railway blocks normal SMTP). Optional: without a key, nothing is emailed.
    resendKey: env.RESEND_API_KEY || '',
    notifyEmail: env.NOTIFY_EMAIL || '',
    mailFrom: env.MAIL_FROM || '',
    confirmToVisitor: env.CONFIRM_TO_VISITOR === 'true',
    // Must match BOOKING in the website's src/data.js.
    booking: {
      days: list(env.BOOKING_DAYS, ['1', '2', '3', '4', '5', '6']).map(Number), // 0 = Sunday ... 6 = Saturday
      slots: list(env.BOOKING_SLOTS, DEFAULT_SLOTS),
      maxDaysAhead: Number(env.MAX_DAYS_AHEAD) || 45,
    },
  }
}

// The server refuses to start with weak or missing secrets.
export function configProblems(c) {
  const p = []
  if (!c.databaseUrl) p.push('DATABASE_URL is missing (add the Railway Postgres database to this service).')
  if (c.adminPassword.length < 12) p.push('ADMIN_PASSWORD must be at least 12 characters.')
  if (c.sessionSecret.length < 32) p.push('SESSION_SECRET must be at least 32 characters.')
  if (c.ipSalt.length < 16) p.push('IP_SALT must be at least 16 characters.')
  if (c.resendKey && (!c.notifyEmail || !c.mailFrom)) p.push('NOTIFY_EMAIL and MAIL_FROM are needed when RESEND_API_KEY is set.')
  return p
}
