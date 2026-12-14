// CSP + security header verification.
// Serves dist/ locally applying the exact headers from public/_headers,
// routes /api/contact to the real Pages Function (Turnstile and Resend stubbed), then
// loads pages in Chromium and asserts zero CSP violations plus a working
// contact form submission.
//
// Run after building with VITE_TURNSTILE_SITE_KEY set: node scripts/test-csp.mjs
// Requires playwright-core (resolved locally or from /tmp/axecheck) and a
// Chromium binary (~/.cache/ms-playwright/chromium-1255 by default).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const CHROME = process.env.CHROME_PATH
  || path.join(process.env.HOME, '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');

let chromium;
try {
  ({ chromium } = await import('playwright-core'));
} catch {
  const req = createRequire('/tmp/axecheck/package.json');
  ({ chromium } = req('playwright-core'));
}

// Parse public/_headers into path -> headers (supports /* and exact paths
// used by this project; cache rules are applied but not asserted).
function parseHeaders() {
  const lines = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8').split('\n');
  const rules = [];
  let current = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const idx = line.indexOf(':');
      current.headers[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return rules;
}
const headerRules = parseHeaders();
function headersFor(urlPath) {
  const out = {};
  for (const rule of headerRules) {
    const p = rule.pattern;
    const match = p === '/*' || p === urlPath
      || (p.endsWith('/*') && urlPath.startsWith(p.slice(0, -1)))
      || (p.includes('*') && new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$').test(urlPath));
    if (match) Object.assign(out, rule.headers);
  }
  return out;
}

// Real contact function with Resend stubbed at the fetch layer.
const realFetch = globalThis.fetch;
let resendCalls = 0;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://challenges.cloudflare.com/turnstile/v0/siteverify')) {
    return new Response(JSON.stringify({
      success: true,
      hostname: '16alves02.pages.dev',
      action: 'portfolio-contact'
    }), { status: 200 });
  }
  if (String(url).startsWith('https://api.resend.com/emails')) {
    resendCalls++;
    return new Response(JSON.stringify({ id: 'stub' }), { status: 200 });
  }
  return realFetch(url, init);
};
const { onRequestPost } = await import('../functions/api/contact.js');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const headers = headersFor(url.pathname);
  if (url.pathname === '/api/contact') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(`http://127.0.0.1:${server.address().port}/api/contact`, {
      method: req.method,
      headers: req.headers,
      body: req.method === 'POST' ? Buffer.concat(chunks) : undefined
    });
    const response = await onRequestPost({ request, env: { RESEND_API_KEY: 'stub-key', TURNSTILE_SECRET_KEY: 'stub-turnstile-secret' } });
    res.writeHead(response.status, { ...headers, 'Content-Type': 'application/json' });
    res.end(await response.text());
    return;
  }
  let file = path.join(DIST, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    const htmlVariant = file + '.html';
    file = fs.existsSync(htmlVariant) ? htmlVariant : path.join(DIST, 'index.html');
  }
  const ext = path.extname(file);
  res.writeHead(200, { ...headers, 'Content-Type': MIME[ext] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
console.log(`Serving dist at ${base} with headers from public/_headers`);

let passed = 0;
let failed = 0;
const check = (name, cond, detail = '') => {
  if (cond) { passed++; console.log(`PASS ${name}`); }
  else { failed++; console.log(`FAIL ${name} ${detail}`); }
};

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', (route) => route.fulfill({
  status: 200,
  contentType: 'application/javascript',
  body: `window.turnstile = {
    render: function (_container, options) {
      options.callback('test-turnstile-token');
      return 'test-widget';
    },
    reset: function () {},
    remove: function () {}
  };`
}));
const violations = [];
const pageErrors = [];
page.on('console', (msg) => {
  const text = msg.text();
  if (/content security policy|refused to (load|execute|apply|connect)/i.test(text)) violations.push(text);
});
page.on('pageerror', (err) => pageErrors.push(String(err)));

// Home page: renders, no CSP violations.
await page.goto(base + '/', { waitUntil: 'networkidle' });
const h1 = await page.textContent('h1').catch(() => null);
check('home page renders an h1', Boolean(h1 && h1.trim()), `h1=${h1}`);
const title = await page.title();
check('home page title present', title.includes('Leonardo Alves'), title);
check('Turnstile is not loaded on the initial home view', await page.locator('script[data-turnstile-api="true"]').count() === 0);

// Case page (static prerender with inline theme script).
await page.goto(base + '/projects/hoop.html', { waitUntil: 'networkidle' });
const caseH1 = await page.textContent('h1').catch(() => null);
check('case page renders an h1', Boolean(caseH1 && caseH1.trim()), `h1=${caseH1}`);
const themeApplied = await page.evaluate(() => document.body.className);
check('inline theme script executed (body class set)', /dark|light|en|pt/.test(themeApplied), themeApplied);

// Privacy page (inline theme script + style block).
await page.goto(base + '/privacy.html', { waitUntil: 'networkidle' });
const privacyH1 = await page.textContent('h1').catch(() => null);
check('privacy page renders', Boolean(privacyH1 && privacyH1.trim()), `h1=${privacyH1}`);

// Contact form end-to-end through the real function.
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + '/#contact', { waitUntil: 'networkidle' });
await page.waitForSelector('script[data-turnstile-api="true"]', { timeout: 5000 }).catch(() => null);
check('Turnstile loads when the contact form approaches the viewport', await page.locator('script[data-turnstile-api="true"]').count() === 1);
await page.fill('#contact-name', 'CSP Test');
await page.fill('#contact-email', 'csp-test@example.com');
await page.fill('#contact-subject', 'CSP smoke test');
await page.fill('#contact-message', 'This message proves the form works under the CSP.');
await page.waitForTimeout(3200); // stay above the 3s minimum fill time
const turnstileRole = await page.locator('.contact-turnstile').getAttribute('role');
check('Turnstile container is an accessible labelled group', turnstileRole === 'group' && Boolean(await page.locator('.contact-turnstile').getAttribute('aria-label')));
await page.locator('footer .socials a[aria-label="Instagram"]').scrollIntoViewIfNeeded();
const [fallbackRect, instagramRect] = await Promise.all([
  page.locator('.contact-form small a').evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }),
  page.locator('footer .socials a[aria-label="Instagram"]').evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; })
]);
const overlaps = fallbackRect.left < instagramRect.right && fallbackRect.right > instagramRect.left && fallbackRect.top < instagramRect.bottom && fallbackRect.bottom > instagramRect.top;
check('Footer Instagram target does not overlap the contact email fallback', !overlaps, JSON.stringify({ fallbackRect, instagramRect }));
await page.click('button[type="submit"]');
await page.click('button[type="submit"]');
await page.waitForSelector('.contact-success', { timeout: 8000 }).catch(() => null);
const success = await page.$('.contact-success');
check('form submission shows success state', Boolean(success));
check('exactly one stubbed Resend call was made', resendCalls === 1, `calls=${resendCalls}`);

check('zero CSP violations in console', violations.length === 0, violations.join(' | '));
check('zero uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));

// Header presence on the wire.
const homeRes = await realFetch(base + '/');
check('CSP header present', (homeRes.headers.get('content-security-policy') || '').includes("default-src 'self'"));
check('HSTS header present', (homeRes.headers.get('strict-transport-security') || '').includes('max-age=31536000'));
check('nosniff header present', homeRes.headers.get('x-content-type-options') === 'nosniff');
check('frame-ancestors none in CSP', (homeRes.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"));
const csp = homeRes.headers.get('content-security-policy') || '';
check('Turnstile script origin allowed', csp.includes('script-src') && csp.includes('https://challenges.cloudflare.com'));
check('Turnstile frame origin allowed', csp.includes('frame-src https://challenges.cloudflare.com'));
check('Turnstile connect origin allowed', csp.includes('connect-src') && csp.includes('https://challenges.cloudflare.com'));
check('Cloudflare Analytics origins are not allowed', !csp.includes('cloudflareinsights.com') && !csp.includes('static.cloudflareinsights.com'));

await browser.close();
server.close();
console.log(`\nResult: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
