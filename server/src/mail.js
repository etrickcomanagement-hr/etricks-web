// Email through Resend's HTTPS API. Railway blocks SMTP on its normal plans, but HTTPS works everywhere.
export function createMailer(cfg) {
  return async function sendMail({ to, subject, text, replyTo }) {
    if (!cfg.resendKey || !to) return false
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + cfg.resendKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'eTricks Website <' + cfg.mailFrom + '>', to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
        signal: AbortSignal.timeout(10000),
      })
      if (!r.ok) console.error('Resend error', r.status, (await r.text()).slice(0, 200))
      return r.ok
    } catch (e) {
      console.error('Resend failed:', e.message)
      return false
    }
  }
}
