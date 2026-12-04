/**
 * Sends transactional email through Resend's REST API when RESEND_API_KEY is set.
 * Without it (local development), the message is printed to the server console instead.
 */
const RESEND_API_KEY = process.env.RESEND_API_KEY
const MAIL_FROM = process.env.MAIL_FROM ?? 'Ridges <no-reply@example.com>'

export async function sendMail(to: string, subject: string, text: string, html: string) {
  if (!RESEND_API_KEY) {
    console.log(`\n[mail:dev] To: ${to}\nSubject: ${subject}\n\n${text}\n`)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_FROM, to, subject, text, html }),
  })
  if (!res.ok) throw new Error(`Email send failed: ${res.status} ${await res.text()}`)
}
