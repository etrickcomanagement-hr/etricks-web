import { CONTACT, BACKEND } from './data.js'

/* Sends an enquiry or a call booking.
   - When BACKEND.url is set, it goes to our own backend (saved in the database, emailed to the team).
   - If that backend is down or not set, it goes through FormSubmit, so a message is never lost. */

async function viaFormSubmit(fields, subject) {
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + CONTACT.email, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...fields, _subject: subject, _template: 'table' }),
    })
    const j = await r.json()
    return r.ok && String(j.success) !== 'false'
  } catch { return false }
}

// kind: 'contact' | 'booking'. day = 'YYYY-MM-DD', time = '10:00 AM'. formsubmit = { fields, subject } for the backup route.
export async function sendInquiry({ kind, name, email, phone, message, day, time, formsubmit }) {
  if (BACKEND.url) {
    try {
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 12000)
      const r = await fetch(BACKEND.url + '/inquiry.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, name, email, phone, message, day, time }),
        signal: ctl.signal,
      })
      clearTimeout(timer)
      let j = {}
      try { j = await r.json() } catch { /* not json */ }
      if (r.ok && j.ok) return { ok: true }
      if (r.status === 409) return { ok: false, error: 'slot_taken' }
      if (r.status === 429) return { ok: false, error: 'rate_limited' }
      if (r.status === 422) return { ok: false, error: 'invalid' }
      // any other answer means the backend has a problem: use the backup below
    } catch { /* network problem: use the backup below */ }
  }
  return { ok: await viaFormSubmit(formsubmit.fields, formsubmit.subject) }
}

// Times that are already booked, so the booking dialog can grey them out. Returns {} if unavailable.
export async function getTakenSlots(days) {
  if (!BACKEND.url || !days.length) return {}
  try {
    const r = await fetch(BACKEND.url + '/slots.php?days=' + days.join(','))
    const j = await r.json()
    return (r.ok && j.ok && j.taken) || {}
  } catch { return {} }
}
