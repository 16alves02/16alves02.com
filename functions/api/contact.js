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
//
// Security layers:
// 1. Request guards: POST only, same-site Origin when present, JSON
//    Content-Type required, 16 KiB body cap, strict JSON parsing.
// 2. Honeypot and minimum form-fill time checks.
// 3. Mandatory server-side Turnstile Siteverify with single-use token,
//    expected action and hostname validation. Missing configuration,
//    invalid tokens and verification outages fail closed.
// 4. Per-isolate rate limiting and duplicate prevention keyed by a SHA-256
//    hash of CF-Connecting-IP. This remains best-effort because Pages
//    isolates do not share memory.
// 5. Header-injection defence and generic provider error responses.
//
// The project currently uses the shared pages.dev hostname and has no
// Cloudflare zone attached, so a zone-level WAF rate-limit rule cannot be
// applied to this host. Turnstile is configured as the durable bot gate;
// the in-memory counters remain an additional, non-distributed layer.
//
// API contract for the client:
// - 200 { success: true }            message accepted (or silent bot drop)
// - 400 { error: 'validation_failed' } check fields, do NOT open mailto
// - 403 { error: 'forbidden_origin' | 'challenge_failed' } do NOT open mailto
// - 405 { error: 'method_not_allowed' }
// - 409 { error: 'duplicate' }         show "already sent" message, no mailto
// - 413 { error: 'payload_too_large' } show "message too long", no mailto
// - 415 { error: 'unsupported_media_type' }
// - 429 { error: 'rate_limited' }      show "wait a bit" message, no mailto;
//                                      Retry-After header carries seconds
// - 502 { error: 'upstream_error' }    mailto fallback is appropriate
// - 503 { error: 'service_unavailable' } mailto fallback is appropriate
// The client should also send formStartedAt (epoch milliseconds captured
// when the form first renders or receives focus).

const MAX = { name: 100, email: 254, subject: 140, message: 4000 };
const MAX_BODY_BYTES = 16384;
const MIN_MESSAGE = 10;

// Rate limiting configuration (per client IP, accepted submissions only).
const RATE = {
  perHour: 3,
  perDay: 5,
  cooldownMs: 20_000,
  duplicateWindowMs: 10 * 60_000,
  minFillMs: 3_000,
  maxFillAgeMs: 24 * 60 * 60_000
};

// Strict email shape: printable ASCII local part, dotted domain, no spaces
// or control characters anywhere (control chars are stripped before this).
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

// Per-isolate state. Entries are pruned on every request.
const acceptedByIp = new Map(); // ipHash -> number[] (accepted timestamps)
const recentDuplicates = new Map(); // duplicateHash -> timestamp

// Test hooks (inert in production: nothing calls them there).
let nowFn = () => Date.now();
export function __setNowForTests(fn) {
  nowFn = typeof fn === 'function' ? fn : () => Date.now();
}
export function __resetForTests() {
  acceptedByIp.clear();
  recentDuplicates.clear();
}

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders }
  });
}

function fail(error, message, status, extraHeaders) {
  return json({ success: false, error, message }, status, extraHeaders);
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Remove CR, LF and every other control character. Applied to all fields
// that can reach an email header (subject, reply_to, display name) so a
// crafted value can never inject extra headers such as Bcc.
function stripControls(value) {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function verifyTurnstile(token, secret, ip) {
  if (typeof token !== 'string' || token.length < 1 || token.length > 2048) return false;
  try {
    const payload = { secret, response: token };
    if (ip && ip !== 'unknown') payload.remoteip = ip;
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) return null;
    const result = await response.json().catch(() => null);
    const hostname = String(result?.hostname || '').toLowerCase();
    const allowedHostname = hostname === '16alves02.pages.dev'
      || hostname.endsWith('.16alves02.pages.dev');
    return result?.success === true
      && result?.action === 'portfolio-contact'
      && allowedHostname;
  } catch {
    return null;
  }
}

function logEvent(outcome, status, ipHash, detail = '') {
  // Structured log: event type, HTTP status and a short IP hash prefix
  // only. Never log message content, email addresses or secrets.
  console.log(JSON.stringify({
    event: 'contact',
    outcome,
    status,
    ip: ipHash ? ipHash.slice(0, 12) : 'unknown',
    ...(detail ? { detail: String(detail).slice(0, 80) } : {})
  }));
}

function prune(now) {
  const dayAgo = now - 24 * 60 * 60_000;
  for (const [key, stamps] of acceptedByIp) {
    const kept = stamps.filter((t) => t > dayAgo);
    if (kept.length) acceptedByIp.set(key, kept);
    else acceptedByIp.delete(key);
  }
  for (const [key, t] of recentDuplicates) {
    if (now - t > RATE.duplicateWindowMs) recentDuplicates.delete(key);
  }
}

export async function onRequestPost({ request, env }) {
  const now = nowFn();

  // Client identity: CF-Connecting-IP is set by Cloudflare itself and
  // cannot be forged by the visitor. X-Forwarded-For is deliberately
  // ignored. Requests without the header share one 'unknown' bucket.
  const rawIp = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash = await sha256Hex(rawIp);

  if (request.method !== 'POST') {
    logEvent('method_not_allowed', 405, ipHash);
    return fail('method_not_allowed', 'Method not allowed.', 405, { Allow: 'POST' });
  }

  // Same-site check: browsers always send Origin on POST. If it is
  // present it must match this site's own origin.
  const origin = request.headers.get('Origin');
  if (origin) {
    let sameSite = false;
    try {
      sameSite = new URL(origin).origin === new URL(request.url).origin;
    } catch {
      sameSite = false;
    }
    if (!sameSite) {
      logEvent('forbidden_origin', 403, ipHash);
      return fail('forbidden_origin', 'Request origin not allowed.', 403);
    }
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    logEvent('unsupported_media_type', 415, ipHash);
    return fail('unsupported_media_type', 'Content-Type must be application/json.', 415);
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    logEvent('invalid_request', 400, ipHash);
    return fail('invalid_request', 'Invalid request body.', 400);
  }
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    logEvent('payload_too_large', 413, ipHash);
    return fail('payload_too_large', 'Request body too large.', 413);
  }

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    logEvent('invalid_request', 400, ipHash);
    return fail('invalid_request', 'Invalid request body.', 400);
  }
  if (!data || typeof data !== 'object') {
    logEvent('invalid_request', 400, ipHash);
    return fail('invalid_request', 'Invalid request body.', 400);
  }

  // Honeypot filled means a bot: pretend success and drop the submission.
  if (String(data._honey || '').trim()) {
    logEvent('honeypot_drop', 200, ipHash);
    return json({ success: true, message: 'Message received.' });
  }

  // Timing check: a human cannot complete the form in under 3 seconds.
  // Absent field (older cached clients) is allowed and relies on the
  // other layers; a present but implausible value is a silent bot drop.
  if ('formStartedAt' in data) {
    const started = Number(data.formStartedAt);
    const elapsed = now - started;
    if (!Number.isFinite(started) || elapsed < RATE.minFillMs || elapsed > RATE.maxFillAgeMs) {
      logEvent('timing_drop', 200, ipHash);
      return json({ success: true, message: 'Message received.' });
    }
  }

  const name = stripControls(String(data.name || ''));
  const email = stripControls(String(data.email || '')).replace(/\s/g, '');
  const subject = stripControls(String(data.subject || ''));
  const message = String(data.message || '').trim();

  if (
    !name || name.length > MAX.name ||
    !email || email.length > MAX.email || !EMAIL_RE.test(email) ||
    !subject || subject.length > MAX.subject ||
    message.length < MIN_MESSAGE || message.length > MAX.message
  ) {
    logEvent('validation_failed', 400, ipHash);
    return fail('validation_failed', 'Please check the required fields and email format.', 400);
  }

  const turnstileSecret = String(env.TURNSTILE_SECRET_KEY || '').trim();
  if (!turnstileSecret) {
    logEvent('turnstile_unconfigured', 503, ipHash);
    return fail('service_unavailable', 'Security verification is not configured.', 503);
  }
  const turnstileToken = typeof data.turnstileToken === 'string' ? data.turnstileToken.trim() : '';
  const turnstileResult = await verifyTurnstile(turnstileToken, turnstileSecret, rawIp);
  if (turnstileResult === null) {
    logEvent('turnstile_unavailable', 503, ipHash);
    return fail('service_unavailable', 'Security verification is temporarily unavailable.', 503);
  }
  if (!turnstileResult) {
    logEvent('turnstile_failed', 403, ipHash);
    return fail('challenge_failed', 'Please complete the security check and try again.', 403);
  }

  prune(now);

  // Rate limiting on accepted submissions per IP.
  const stamps = acceptedByIp.get(ipHash) || [];
  const hourAgo = now - 60 * 60_000;
  const lastAccepted = stamps.length ? stamps[stamps.length - 1] : 0;
  const inLastHour = stamps.filter((t) => t > hourAgo).length;
  let retryAfter = 0;
  if (lastAccepted && now - lastAccepted < RATE.cooldownMs) {
    retryAfter = Math.ceil((RATE.cooldownMs - (now - lastAccepted)) / 1000);
  } else if (inLastHour >= RATE.perHour) {
    retryAfter = Math.ceil((stamps[stamps.length - RATE.perHour] + 60 * 60_000 - now) / 1000);
  } else if (stamps.length >= RATE.perDay) {
    retryAfter = Math.ceil((stamps[0] + 24 * 60 * 60_000 - now) / 1000);
  }
  if (retryAfter > 0) {
    logEvent('rate_limited', 429, ipHash);
    return fail(
      'rate_limited',
      'Too many messages sent. Please wait a little before trying again.',
      429,
      { 'Retry-After': String(retryAfter) }
    );
  }

  // Duplicate prevention: same sender + same normalized message inside
  // 10 minutes is treated as an accidental double submit.
  const normalizedMessage = message.toLowerCase().replace(/\s+/g, ' ');
  const duplicateHash = await sha256Hex(`${email.toLowerCase()}|${normalizedMessage}`);
  const duplicateAt = recentDuplicates.get(duplicateHash);
  if (duplicateAt && now - duplicateAt <= RATE.duplicateWindowMs) {
    logEvent('duplicate', 409, ipHash);
    return fail('duplicate', 'This message was already sent. Thank you.', 409);
  }

  const resendApiKey = String(env.RESEND_API_KEY || '').trim();
  if (!resendApiKey) {
    logEvent('service_unavailable', 503, ipHash);
    return fail('service_unavailable', 'Email service is not configured.', 503);
  }

  const to = String(env.CONTACT_TO || '16alves02@gmail.com').trim();
  const from = String(env.CONTACT_FROM || 'Portefólio 16alves02 <onboarding@resend.dev>').trim();
  const emailSubject = `[Portefólio] ${subject}`;
  const text = `${message}\n\n- ${name} (${email})`;
  const html = `<p>${escapeHtml(message).replaceAll('\n', '<br>')}</p><p>- ${escapeHtml(name)} (${escapeHtml(email)})</p>`;

  let resendResponse;
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: emailSubject, text, html })
    });
  } catch {
    logEvent('upstream_error', 502, ipHash);
    return fail('upstream_error', 'Email service unavailable.', 502);
  }

  if (!resendResponse.ok) {
    const providerError = await resendResponse.json().catch(() => null);
    const providerCode = String(providerError?.name || providerError?.code || 'unknown').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
    logEvent('upstream_error', 502, ipHash, `resend_${resendResponse.status}_${providerCode}`);
    return fail('upstream_error', 'Email service unavailable.', 502);
  }

  // Record acceptance only after the provider confirmed delivery.
  stamps.push(now);
  acceptedByIp.set(ipHash, stamps);
  recentDuplicates.set(duplicateHash, now);

  logEvent('accepted', 200, ipHash);
  return json({ success: true, message: 'Message sent.' });
}

export async function onRequest() {
  return fail('method_not_allowed', 'Method not allowed.', 405, { Allow: 'POST' });
}
