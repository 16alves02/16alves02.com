import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, __resetForTests, __setNowForTests } from './contact.js';

const NOW = 1_800_000_000_000;
const IP = '203.0.113.7';
const TOKEN = 'turnstile-token-for-regression-test';

afterEach(() => {
  globalThis.fetch = originalFetch;
  __resetForTests();
  __setNowForTests(() => Date.now());
});

const originalFetch = globalThis.fetch;

function makeRequest(token = TOKEN) {
  return new Request('https://16alves02.pages.dev/api/contact', {
    method: 'POST',
    headers: {
      Origin: 'https://16alves02.pages.dev',
      'Content-Type': 'application/json',
      'CF-Connecting-IP': IP
    },
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Security test',
      message: 'A valid contact message for testing.',
      formStartedAt: NOW - 5000,
      turnstileToken: token
    })
  });
}

function installFetch(siteverifyResult = {
  success: true,
  hostname: '16alves02.pages.dev',
  action: 'portfolio-contact'
}) {
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url) === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      return new Response(JSON.stringify(siteverifyResult), { status: 200 });
    }
    if (String(url) === 'https://api.resend.com/emails') {
      return new Response(JSON.stringify({ id: 'test-message-id' }), { status: 200 });
    }
    throw new Error('Unexpected outbound request');
  };
  return calls;
}

test('accepts a valid single-use Turnstile token before sending email', async () => {
  __setNowForTests(() => NOW);
  const calls = installFetch();
  const response = await onRequestPost({
    request: makeRequest(),
    env: { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' }
  });

  assert.equal(response.status, 200);
  assert.equal(calls.filter((call) => call.url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify').length, 1);
  assert.equal(calls.filter((call) => call.url === 'https://api.resend.com/emails').length, 1);
  const verification = JSON.parse(calls[0].options.body);
  assert.equal(verification.secret, 'test-secret');
  assert.equal(verification.response, TOKEN);
  assert.equal(verification.remoteip, IP);
});

test('rejects invalid Turnstile tokens without sending email', async () => {
  __setNowForTests(() => NOW);
  const calls = installFetch({ success: false, 'error-codes': ['invalid-input-response'] });
  const response = await onRequestPost({
    request: makeRequest(),
    env: { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' }
  });

  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, 'challenge_failed');
  assert.equal(calls.some((call) => call.url === 'https://api.resend.com/emails'), false);
});

test('rejects tokens issued for a different hostname or action', async () => {
  __setNowForTests(() => NOW);
  installFetch({ success: true, hostname: 'attacker.example', action: 'portfolio-contact' });
  const wrongHost = await onRequestPost({
    request: makeRequest(),
    env: { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' }
  });
  assert.equal(wrongHost.status, 403);

  __resetForTests();
  installFetch({ success: true, hostname: '16alves02.pages.dev', action: 'login' });
  const wrongAction = await onRequestPost({
    request: makeRequest(),
    env: { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' }
  });
  assert.equal(wrongAction.status, 403);
});

test('fails closed when the secret is missing or Siteverify is unavailable', async () => {
  __setNowForTests(() => NOW);
  const missingSecret = await onRequestPost({
    request: makeRequest(),
    env: { RESEND_API_KEY: 'test-resend-key' }
  });
  assert.equal(missingSecret.status, 503);

  globalThis.fetch = async () => { throw new Error('network unavailable'); };
  const unavailable = await onRequestPost({
    request: makeRequest(),
    env: { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' }
  });
  assert.equal(unavailable.status, 503);
});

test('rejects a replayed token when Siteverify reports a duplicate redemption', async () => {
  __setNowForTests(() => NOW);
  let count = 0;
  globalThis.fetch = async (url) => {
    if (String(url) === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      count += 1;
      return new Response(JSON.stringify(count === 1
        ? { success: true, hostname: '16alves02.pages.dev', action: 'portfolio-contact' }
        : { success: false, 'error-codes': ['timeout-or-duplicate'] }), { status: 200 });
    }
    if (String(url) === 'https://api.resend.com/emails') {
      return new Response(JSON.stringify({ id: 'test-message-id' }), { status: 200 });
    }
    throw new Error('Unexpected outbound request');
  };

  const env = { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-resend-key' };
  const first = await onRequestPost({ request: makeRequest(), env });
  const replay = await onRequestPost({ request: makeRequest(), env });

  assert.equal(first.status, 200);
  assert.equal(replay.status, 403);
  assert.equal((await replay.json()).error, 'challenge_failed');
});
