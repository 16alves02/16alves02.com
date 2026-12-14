// Security tests for functions/api/contact.js.
// Run: node scripts/test-contact-security.mjs
// Stubs the Resend fetch call and the clock; no network access is used.

import { onRequestPost, onRequest, __setNowForTests, __resetForTests } from '../functions/api/contact.js';

let now = 1_700_000_000_000;
__setNowForTests(() => now);
const advance = (ms) => { now += ms; };

let resendCalls = [];
let resendStatus = 200;
let siteverifyResult = { success: true, hostname: '16alves02.pages.dev', action: 'portfolio-contact' };
let siteverifyCalls = [];
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://challenges.cloudflare.com/turnstile/v0/siteverify')) {
    siteverifyCalls.push({ url: String(url), body: JSON.parse(init.body) });
    return new Response(JSON.stringify(siteverifyResult), { status: 200 });
  }
  if (String(url).startsWith('https://api.resend.com/emails')) {
    resendCalls.push({ url: String(url), body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ id: 'test' }), { status: resendStatus });
  }
  throw new Error('Unexpected outbound request');
};

const ENV = { RESEND_API_KEY: 'test-key-not-real', TURNSTILE_SECRET_KEY: 'test-turnstile-secret' };
function resetTestState() {
  __resetForTests();
  resendCalls = [];
  resendStatus = 200;
  siteverifyResult = { success: true, hostname: '16alves02.pages.dev', action: 'portfolio-contact' };
  siteverifyCalls = [];
}
let ipCounter = 0;
const freshIp = () => `203.0.113.${++ipCounter}`;

function makeRequest(body, { ip = freshIp(), method = 'POST', contentType = 'application/json', origin = 'https://16alves02.pages.dev', raw } = {}) {
  const headers = { 'Content-Type': contentType, 'CF-Connecting-IP': ip };
  if (origin !== null) headers.Origin = origin;
  return new Request('https://16alves02.pages.dev/api/contact', {
    method,
    headers,
    body: method === 'POST' ? (raw !== undefined ? raw : JSON.stringify(body)) : undefined
  });
}

const valid = (overrides = {}) => ({
  name: 'Test Visitor',
  email: 'visitor@example.com',
  subject: 'Hello',
  message: 'This is a perfectly reasonable test message.',
  formStartedAt: now - 30_000,
  turnstileToken: 'test-turnstile-token',
  ...overrides
});

let passed = 0;
let failed = 0;
function check(name, condition, detail = '') {
  if (condition) { passed++; console.log(`PASS ${name}`); }
  else { failed++; console.log(`FAIL ${name} ${detail}`); }
}

async function call(req, env = ENV) {
  const res = await onRequestPost({ request: req, env });
  return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
}

// 1. Valid submission: 200, exactly one Resend call, reply_to preserved.
{
  resetTestState();
  const r = await call(makeRequest(valid()));
  check('valid submission returns 200', r.status === 200 && r.body.success === true, JSON.stringify(r.body));
  check('valid submission makes exactly 1 Resend call', resendCalls.length === 1, `calls=${resendCalls.length}`);
  check('reply_to is the visitor email', resendCalls[0]?.body.reply_to === 'visitor@example.com');
  check('From stays on the fixed server identity', resendCalls[0]?.body.from.includes('onboarding@resend.dev'));
}

// 2. Rate limit: 3 accepted per hour allowed, 4th returns 429.
{
  resetTestState();
  const ip = freshIp();
  for (let i = 0; i < 3; i++) {
    advance(21_000); // step past the 20s cooldown
    const r = await call(makeRequest(valid({ message: `Unique message number ${i} for rate test.` }), { ip }));
    check(`accepted submission ${i + 1} of 3`, r.status === 200, `status=${r.status}`);
  }
  advance(21_000);
  const r4 = await call(makeRequest(valid({ message: 'Fourth message inside the same hour.' }), { ip }));
  check('4th submission within the hour returns 429', r4.status === 429 && r4.body.error === 'rate_limited', `status=${r4.status}`);
  check('429 carries a Retry-After header', Number(r4.headers.get('Retry-After')) > 0);
  check('429 made no extra Resend call', resendCalls.length === 3, `calls=${resendCalls.length}`);
}

// 3. Cooldown: second submission 5s after an accepted one returns 429.
{
  resetTestState();
  const ip = freshIp();
  const r1 = await call(makeRequest(valid(), { ip }));
  advance(5_000);
  const r2 = await call(makeRequest(valid({ message: 'Sent five seconds later, too soon.' }), { ip }));
  check('first submission accepted', r1.status === 200);
  check('submission inside 20s cooldown returns 429', r2.status === 429, `status=${r2.status}`);
}

// 4. Duplicate: same email + message within 10 minutes returns 409.
{
  resetTestState();
  const ip = freshIp();
  await call(makeRequest(valid(), { ip }));
  advance(60_000);
  const r = await call(makeRequest(valid({ message: '  THIS is a perfectly   reasonable test MESSAGE. ' }), { ip: freshIp() }));
  check('duplicate (normalized) returns 409', r.status === 409 && r.body.error === 'duplicate', `status=${r.status}`);
  advance(11 * 60_000);
  const r2 = await call(makeRequest(valid(), { ip: freshIp() }));
  check('same message after 10 minutes is accepted again', r2.status === 200, `status=${r2.status}`);
}

// 5. Timing: form filled in 500ms is silently dropped (200, no Resend call).
{
  resetTestState();
  const r = await call(makeRequest(valid({ formStartedAt: now - 500 })));
  check('too-fast submission returns silent 200', r.status === 200 && r.body.success === true);
  check('too-fast submission made 0 Resend calls', resendCalls.length === 0);
  const r2 = await call(makeRequest(valid({ formStartedAt: 'not-a-number' })));
  check('invalid formStartedAt returns silent 200', r2.status === 200);
  check('invalid formStartedAt made 0 Resend calls', resendCalls.length === 0);
  const noField = valid(); delete noField.formStartedAt;
  const r3 = await call(makeRequest(noField));
  check('absent formStartedAt is allowed (backward compatible)', r3.status === 200 && resendCalls.length === 1);
}

// 6. Honeypot: filled honeypot returns silent 200, no Resend call.
{
  resetTestState();
  const r = await call(makeRequest(valid({ _honey: 'http://spam.example' })));
  check('honeypot returns silent 200', r.status === 200 && r.body.success === true);
  check('honeypot made 0 Resend calls', resendCalls.length === 0);
}

// 7. Oversized body returns 413.
{
  resetTestState();
  const r = await call(makeRequest(valid({ message: 'x'.repeat(20_000) })));
  check('oversized body returns 413', r.status === 413 && r.body.error === 'payload_too_large', `status=${r.status}`);
}

// 8. Wrong Content-Type returns 415.
{
  resetTestState();
  const r = await call(makeRequest(valid(), { contentType: 'text/plain' }));
  check('wrong content-type returns 415', r.status === 415, `status=${r.status}`);
}

// 9. Bad Origin returns 403; missing Origin is allowed.
{
  resetTestState();
  const r = await call(makeRequest(valid(), { origin: 'https://evil.example' }));
  check('cross-site Origin returns 403', r.status === 403 && r.body.error === 'forbidden_origin', `status=${r.status}`);
  check('403 made 0 Resend calls', resendCalls.length === 0);
  const r2 = await call(makeRequest(valid(), { origin: null }));
  check('absent Origin is allowed', r2.status === 200, `status=${r2.status}`);
}

// 10. Non-POST returns 405 (both entry points).
{
  const res = await onRequest({ request: makeRequest(null, { method: 'GET' }), env: ENV });
  check('GET via onRequest returns 405', res.status === 405);
  const r = await call(makeRequest(null, { method: 'GET' }));
  check('GET via onRequestPost returns 405', r.status === 405);
}

// 11. Header injection: CRLF + Bcc in subject/name is stripped.
{
  resetTestState();
  const r = await call(makeRequest(valid({
    subject: 'Hello\r\nBcc: victim@example.com',
    name: 'Evil\r\nX-Injected: 1'
  })));
  check('injection attempt still returns 200 (sanitized)', r.status === 200, `status=${r.status}`);
  const sent = resendCalls[0]?.body;
  check('Resend subject contains no CR/LF', sent && !/[\r\n]/.test(sent.subject), JSON.stringify(sent?.subject));
  check('Resend reply_to contains no CR/LF', sent && !/[\r\n]/.test(sent.reply_to));
  check('Resend text body contains no injected header line', sent && !sent.text.includes('\r\nBcc:'));
}

// 12. Malformed JSON returns 400.
{
  resetTestState();
  const r = await call(makeRequest(null, { raw: '{not json' }));
  check('malformed JSON returns 400', r.status === 400, `status=${r.status}`);
}

// 13. Missing API key returns 503 and consumes no quota.
{
  resetTestState();
  const r = await call(makeRequest(valid()), { TURNSTILE_SECRET_KEY: 'test-turnstile-secret' });
  check('missing RESEND_API_KEY returns 503', r.status === 503, `status=${r.status}`);
  const r2 = await call(makeRequest(valid()));
  check('503 did not consume rate quota', r2.status === 200, `status=${r2.status}`);
}

// 14. Resend failure returns generic 502 without provider details.
{
  resetTestState(); resendStatus = 500;
  const r = await call(makeRequest(valid()));
  check('Resend 500 returns 502', r.status === 502 && r.body.error === 'upstream_error', `status=${r.status}`);
  check('502 body leaks no provider details', !JSON.stringify(r.body).includes('resend') && !JSON.stringify(r.body).includes('500'));
  resendStatus = 200;
  const r2 = await call(makeRequest(valid()));
  check('failed send did not consume rate quota', r2.status === 200, `status=${r2.status}`);
}

// 15. Validation: bad email and short message return 400.
{
  resetTestState();
  const r = await call(makeRequest(valid({ email: 'not an email' })));
  check('invalid email returns 400', r.status === 400, `status=${r.status}`);
  const r2 = await call(makeRequest(valid({ message: 'short' })));
  check('message under 10 chars returns 400', r2.status === 400, `status=${r2.status}`);
}

// 16. Forged X-Forwarded-For cannot reset the rate bucket.
{
  resetTestState();
  const ip = freshIp();
  await call(makeRequest(valid(), { ip }));
  advance(1_000);
  const req = makeRequest(valid({ message: 'Trying to dodge the cooldown with a forged header.' }), { ip });
  req.headers.set('X-Forwarded-For', '198.51.100.99');
  const r = await call(req);
  check('forged X-Forwarded-For does not bypass cooldown', r.status === 429, `status=${r.status}`);
}


 // 17. Missing Turnstile secret fails closed before contacting Resend.
{
  resetTestState();
  const r = await call(makeRequest(valid()), { RESEND_API_KEY: 'test-key-not-real' });
  check('missing Turnstile secret returns 503', r.status === 503 && r.body.error === 'service_unavailable', `status=${r.status}`);
  check('missing Turnstile secret makes no Siteverify call', siteverifyCalls.length === 0);
  check('missing Turnstile secret makes no Resend call', resendCalls.length === 0);
}

// 18. Invalid Turnstile token fails closed before contacting Resend.
{
  resetTestState();
  siteverifyResult = { success: false, hostname: '16alves02.pages.dev', action: 'portfolio-contact' };
  const r = await call(makeRequest(valid()));
  check('invalid Turnstile token returns 403', r.status === 403 && r.body.error === 'challenge_failed', `status=${r.status}`);
  check('invalid Turnstile token makes no Resend call', resendCalls.length === 0);
}

// 19. User-controlled HTML is escaped before it reaches the email HTML body.
{
  resetTestState();
  const r = await call(makeRequest(valid({
    name: '<img src=x onerror=alert(1)>',
    message: '<script>alert(1)</script> hello there'
  })));
  const html = resendCalls[0]?.body.html || '';
  check('HTML injection payload is escaped in email body', r.status === 200 && !html.includes('<script>') && !html.includes('<img'));
}

console.log(`\nResult: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
