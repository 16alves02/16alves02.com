// Contact form endpoint (Cloudflare Pages Function).
//
// Receives the portfolio contact form, validates it and forwards it by email
// through Resend. The Resend API key lives in the RESEND_API_KEY environment
// variable (Cloudflare Pages > Settings > Variables and secrets) and never
// reaches the browser.
//
// Optional environment variables:
// - CONTACT_TO: inbox that receives the messages (default 16alves02@gmail.com)
// - CONTACT_FROM: sender identity. Until a domain is verified in Resend this
//   must stay on the resend.dev test sender, which only delivers to the
//   Resend account owner's inbox.

const MAX = { name: 100, email: 254, subject: 140, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ success: false, message: 'Invalid request body.' }, 400);
  }

  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim();
  const subject = String(data.subject || '').trim();
  const message = String(data.message || '').trim();

  // Honeypot filled means a bot: pretend success and drop the submission.
  if (String(data._honey || '').trim()) {
    return json({ success: true, message: 'Message received.' });
  }

  if (
    !name || name.length > MAX.name ||
    !email || email.length > MAX.email || !EMAIL_RE.test(email) ||
    !subject || subject.length > MAX.subject ||
    message.length < 10 || message.length > MAX.message
  ) {
    return json({ success: false, message: 'Please check the required fields and email format.' }, 400);
  }

  if (!env.RESEND_API_KEY) {
    return json({ success: false, message: 'Email service is not configured.' }, 503);
  }

  const to = env.CONTACT_TO || '16alves02@gmail.com';
  const from = env.CONTACT_FROM || 'Portefólio 16alves02 <onboarding@resend.dev>';
  const emailSubject = `[Portefólio] ${subject}`;
  const text = `${message}\n\n— ${name} (${email})`;
  const html = `<p>${escapeHtml(message).replaceAll('\n', '<br>')}</p><p>— ${escapeHtml(name)} (${escapeHtml(email)})</p>`;

  let resendResponse;
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: emailSubject, text, html })
    });
  } catch {
    return json({ success: false, message: 'Email service unavailable.' }, 502);
  }

  if (!resendResponse.ok) {
    return json({ success: false, message: 'Email service rejected the message.' }, 502);
  }

  return json({ success: true, message: 'Message sent.' });
}

export async function onRequest() {
  return json({ success: false, message: 'Method not allowed.' }, 405);
}
