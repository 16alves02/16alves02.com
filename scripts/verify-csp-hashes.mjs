// Verifies that every inline executable <script> in dist/ is allowed by
// the Content-Security-Policy in public/_headers (sha256 hash present).
// Run after a build: node scripts/verify-csp-hashes.mjs
// If this fails, the prerender inline script changed: recompute the hash
// printed below and update the CSP, or move the script to an external
// file (preferred long-term fix).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const headers = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
const cspLine = headers.split('\n').find((l) => l.includes('Content-Security-Policy')) || '';

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : (e.name.endsWith('.html') ? [p] : []);
  });
}

const found = new Map();
for (const file of htmlFiles(path.join(ROOT, 'dist'))) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (m[1].includes('ld+json')) continue; // data block, not executed
    const hash = 'sha256-' + crypto.createHash('sha256').update(m[2]).digest('base64');
    if (!found.has(hash)) found.set(hash, []);
    found.get(hash).push(path.relative(ROOT, file));
  }
}

let failed = 0;
const cspValue = cspLine.slice(cspLine.indexOf(':') + 1);
for (const name of ['script-src', 'connect-src', 'frame-src']) {
  const directive = cspValue.split(';').map((part) => part.trim()).find((part) => part.startsWith(name + ' ')) || '';
  const ok = directive.includes('https://challenges.cloudflare.com');
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} allows the Turnstile origin`);
  if (!ok) failed++;
}
for (const [hash, files] of found) {
  const ok = cspLine.includes(`'${hash}'`);
  console.log(`${ok ? 'PASS' : 'FAIL'} '${hash}' used by ${files.join(', ')}`);
  if (!ok) failed++;
}
console.log(`\nResult: ${found.size - failed} of ${found.size} inline script hashes allowed by CSP`);
process.exit(failed ? 1 : 0);
