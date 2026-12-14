# Security Audit - Portfolio 16alves02 - 2026-12-08

Scope: Phases 11-12 (security hardening and audit) for the portfolio at
16alves02.pages.dev. Work performed in the local repository on branch
`main`. Files changed by this audit: `functions/api/contact.js`,
`public/_headers`, `public/_redirects`, `scripts/test-contact-security.mjs`,
`scripts/test-csp.mjs`, `scripts/verify-csp-hashes.mjs`,
`docs/security-test-output.txt`, and this report. No changes were made to
`src/App.jsx`, CSS, `index.html` or the case-study pages.

## Executive summary

The portfolio is a static React single-page application with prerendered
static pages, hosted on Cloudflare Pages, plus one serverless endpoint
(`POST /api/contact`) that forwards contact-form messages through Resend.
The attack surface is small and the codebase was already clean in several
respects: no secrets in the repository or its history, no third-party
scripts or fonts, no unsafe DOM APIs, and a privacy page that matches the
implementation in most respects.

Two gaps mattered. First, the contact endpoint had a honeypot and field
validation but no rate limiting, duplicate control, timing check or
request guards, so a script could flood the inbox and burn the Resend
quota. Second, the site sent no security headers at all: no
Content-Security-Policy, no HSTS, no clickjacking or MIME-sniffing
protection. Both gaps are now fixed in code and verified by automated
tests. No critical or high-severity issue remains open in the code; the
main residual risk is operational and sits with the Cloudflare dashboard
(rate limiting rule and Turnstile), which only the account owner can
configure. Exact settings are provided in the follow-ups section.

Test results: 41 of 41 contact-endpoint security tests pass; 13 of 13
browser-level CSP and form tests pass with zero CSP violations; 3 of 3
inline-script hashes in the built HTML are allowed by the new CSP.

## Architecture and attack surface

- Static hosting: Cloudflare Pages serves `dist/` (React SPA bundle plus
  prerendered HTML for home, FAQ, privacy, terms, thanks, 404 and six
  project case pages).
- Dynamic surface: a single Pages Function, `functions/api/contact.js`.
  `public/_routes.json` restricts function invocation to `/api/*`, so no
  other route can reach server code.
- Email: the function calls the Resend API server-side with
  `RESEND_API_KEY` from Cloudflare environment variables. The key never
  reaches the browser. The sender is the Resend test identity
  (`onboarding@resend.dev`) until a domain is verified; `reply_to` is the
  visitor address.
- Client data: the browser stores only two `localStorage` preferences
  (`portfolio-language`, `portfolio-theme`). No cookies are set by the
  site. No analytics, advertising or third-party scripts, fonts or images
  are loaded; every resource is same-origin.
- Trust boundaries: (1) browser to Pages Function (untrusted input),
  (2) function to Resend (authenticated with the secret key),
  (3) build pipeline (Vite + prerender script) producing the static HTML
  whose inline scripts the CSP must allow.

## Findings

Severity scale: Critical, High, Medium, Low, Info. Status reflects the
state after this audit's changes.

### F1 - High - Contact endpoint had no abuse controls beyond a honeypot

- Description: before this audit, any script could POST unlimited
  messages to `/api/contact`. The only defences were a honeypot field
  and field-length validation. Impact: inbox flooding, Resend quota
  exhaustion (the free tier is small), and potential sender-reputation
  damage once a real domain is verified.
- Evidence: original `functions/api/contact.js` (no counters, no timing
  check, no duplicate control).
- Fix: layered anti-spam in `functions/api/contact.js`:
  - Rate limiting per client IP: maximum 3 accepted submissions per
    60 minutes, 5 per 24 hours, 20-second cooldown between accepted
    submissions. Exceeding returns HTTP 429 with
    `{ success: false, error: 'rate_limited' }` and a `Retry-After`
    header. Counters are keyed by the SHA-256 hash of
    `CF-Connecting-IP` (set by Cloudflare, not forgeable);
    `X-Forwarded-For` is never trusted. Requests without the header
    share a single `unknown` bucket. Entries older than 24 hours are
    pruned on every request.
  - Duplicate prevention: SHA-256 of the lowercased email plus the
    whitespace-normalized message; the same hash within 10 minutes
    returns HTTP 409 `{ error: 'duplicate' }`.
  - Timing check: the client sends `formStartedAt` (epoch ms). A
    submission completed in under 3 seconds, with a future timestamp,
    older than 24 hours, or with a non-numeric value is silently
    dropped with a fake HTTP 200 success and no email sent. An absent
    field (older cached clients) is allowed and relies on the other
    layers.
  - Exactly one Resend call per accepted submission; acceptance is
    recorded only after Resend confirms delivery, so failures never
    consume quota.
- Retest: `scripts/test-contact-security.mjs` tests 2, 3, 4, 5, 6 and
  16 (rate limit, cooldown, duplicate window, timing drops, honeypot,
  forged `X-Forwarded-For`). All pass.
- Residual risk: Cloudflare Pages Functions run on many short-lived
  isolates with no shared memory, so in-memory counters are best-effort.
  The durable layer is a dashboard rate-limiting rule plus Turnstile
  (see follow-ups). Residual severity after the code fix: Medium until
  the dashboard rule exists, Low after.

### F2 - Medium - No security headers (CSP, HSTS, clickjacking, sniffing)

- Description: `public/_headers` contained only `Cache-Control` rules.
  The site could be framed by any origin, browsers could MIME-sniff
  responses, and any future script-injection bug would have had no
  second line of defence.
- Evidence: previous `public/_headers`; built HTML contains one inline
  theme/language script on the static pages (three distinct variants
  across pages, produced by the prerender step), inline `<style>`
  blocks, and inline `style` attributes.
- Fix: `public/_headers` now sends, on every route:
  - `Content-Security-Policy: default-src 'self'; script-src 'self'`
    plus the three sha256 hashes of the prerendered inline scripts;
    `style-src 'self' 'unsafe-inline'` (justified in F7);
    `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`;
    `media-src 'self'`; `worker-src 'self'`; `manifest-src 'self'`;
    `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`;
    `object-src 'none'`; `upgrade-insecure-requests`.
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Resource-Policy: same-origin`
  - `X-Frame-Options: DENY` (legacy companion to `frame-ancestors`)
  - Cache rules kept and extended: HTML `no-cache`, `/assets/*`
    immutable for one year, `/images/*` one day.
- Retest: `scripts/test-csp.mjs` serves `dist/` with these exact
  headers, loads the home page, a case page and the privacy page in
  Chromium, submits the contact form end-to-end through the real
  function, and asserts zero CSP violations. 13 of 13 pass.
  `scripts/verify-csp-hashes.mjs` confirms all three inline-script hashes
  in the built HTML are present in the CSP.

### F3 - Medium - Email header injection surface

- Description: `subject`, `name` and `email` were placed into the email
  subject line and `reply_to` without stripping control characters. The
  Resend JSON API would most likely have rejected or neutralized a
  CRLF payload, but the defence depended entirely on the provider.
- Evidence: original `functions/api/contact.js` trimmed whitespace only.
- Fix: a `stripControls` step removes CR, LF and all other control
  characters (U+0000-U+001F, U+007F) from name, subject and email before
  any header use; the email is additionally validated against a strict
  ASCII regex with no spaces. The `From` identity stays fixed
  server-side.
- Retest: test 11 submits `Hello\r\nBcc: victim@example.com` as the
  subject and asserts the Resend payload contains no CR/LF anywhere.

### F4 - Medium - Missing request guards on the endpoint

- Description: the endpoint accepted any Content-Type, unbounded body
  sizes, cross-site POSTs (no Origin check) and returned provider-flavoured
  error messages.
- Fix: non-POST returns 405 with `Allow: POST`; a present `Origin`
  header must match the site origin or the request returns 403;
  Content-Type must include `application/json` or 415; bodies over
  16384 bytes return 413; malformed JSON returns 400. Every error is a
  generic JSON body with a stable `error` code and no provider details.
  Server logs are structured (`event`, `outcome`, `status`, 12-char IP
  hash prefix) and never contain message content, email addresses or
  secrets.
- Retest: tests 7, 8, 9, 10, 12 and 14. All pass.

### F5 - Low - Dead `/admin` rewrite rules

- Description: `public/_redirects` rewrote `/admin` and `/admin/*` to
  `/admin/index.html`, which does not exist. The rules suggested an
  admin panel the site does not have (the privacy page correctly states
  there is none) and could mask future routing mistakes.
- Fix: removed both rules. The SPA fallbacks for `/projects/*` and
  `/profile` remain.
- Retest: rebuilt; `dist/_redirects` matches `public/_redirects`.

### F6 - Low - Dependencies slightly behind; `npm audit` unavailable

- Description: `npm audit` could not run: the package registry policy
  denied the audit endpoint (exact error recorded under Tests not
  performed). A manual review was done instead.
- Evidence (`npm outdated`, 2026-12-08): react and react-dom 19.3.0
  (19.3.1 available), framer-motion 12.23.24 (12.43.0 wanted within
  semver), lucide-react 1.70.0 (1.89.0), vite 6.4.6 (current in the 6.x
  line), @vitejs/plugin-react 4.7.0 (dev-only). Transitive: esbuild
  0.25.12, rollup 4.64.5, postcss 8.5.29.
- Assessment: the December 2025 React Server Components advisories
  (CVE-2025-55182 family) affect server-rendered RSC frameworks; this
  site is a static SPA with no RSC server, so they are not exploitable
  here, but the 19.3.1 patch update is still recommended hygiene. The
  known Vite and esbuild advisories concern the local dev server, not
  the production static output, and the installed versions are in the
  patched lines. No applicable critical advisory was identified.
- Fix: none applied (dependency updates belong to the owning team and
  need a visual regression pass). Recommendation: update react and
  react-dom to 19.3.1, framer-motion and lucide-react to their wanted
  versions, then re-run the build and the CSP tests. Consider moving
  to Vite 8 in a separate, tested step.

### F7 - Low - CSP allows inline styles (`style-src 'unsafe-inline'`)

- Description: the prerendered HTML contains inline `<style>` blocks
  (14 distinct contents across pages) and inline `style` attributes,
  and framer-motion sets inline styles at runtime. A hash-only style
  policy would need `style-src-attr 'unsafe-inline'` anyway and would
  break on every CSS edit.
- Assessment: accepted. CSS injection alone cannot execute script in
  modern browsers, and the usual exfiltration tricks require attacker
  control of HTML, which does not exist here (no
  `dangerouslySetInnerHTML`, React escapes all rendered values).
- Future fix: move the prerendered style blocks into one external
  stylesheet and replace inline style attributes with classes, then
  tighten to `style-src 'self'`.

### F8 - Low - CSP script hashes are coupled to prerender output

- Description: the three `script-src` hashes match the inline
  theme/language script exactly as the prerender step emits it today.
  Any change to that script (or to the per-page variants) makes the
  browser block it. The failure mode is graceful: pages still render,
  only the pre-paint theme/language class is lost.
- Mitigation in place: `scripts/verify-csp-hashes.mjs` fails loudly if
  a built page contains an inline script the CSP does not allow. Run it
  after every build, before publishing. This is not theoretical:
  during this audit the case-page script changed under concurrent
  design work, the verifier caught the drift (2 of 3 hashes), the CSP
  was updated to the new hash, and all browser tests passed again.
- Future fix (recommended): extract the theme script to an external
  file (for example `/theme-init.js`) so `script-src 'self'` suffices
  and the hashes can be dropped. This touches the prerender step and
  belongs to the design team.

### F9 - Info - Privacy page needs three small updates

- The privacy page (updated 2026-12-08) already discloses Cloudflare
  hosting, Resend processing, the honeypot, localStorage preferences,
  retention (Resend logs 30 days, inbox up to 24 months) and GDPR
  rights including the CNPD complaint route. During this audit the
  design team also added anti-spam disclosure to section 2 (rate
  limiting with hashed-IP counters kept briefly, duplicate detection,
  fill-time verification, no profiling), which covers the new
  processing accurately. Remaining copy gaps are future-facing:
  1. Structured security logs keep a short IP hash prefix; the current
     Cloudflare hosting disclosure arguably covers this, and one extra
     clause would make it explicit. Optional.
  2. If Turnstile is enabled later, disclose it before activation: it
     loads a Cloudflare script and processes a challenge token. The
     CSP must also be extended at the same time (see follow-ups).
  3. If Cloudflare Web Analytics is enabled, the current statement
     that the site uses no analytics tools must be revised. Web
     Analytics is cookieless, but it is still measurement and should
     be disclosed.

### F10 - Info - Form without JavaScript

- The form carries `action="/api/contact" method="POST"`, but a native
  browser submission sends form-encoded data, which the endpoint now
  rejects with 415 (previously 400). JavaScript is required for the
  form to work. This is pre-existing behaviour, not a regression.
  Suggestion for the design team: add a `<noscript>` hint with the
  direct email address next to the form.

### F11 - Info - CV PDFs are clean

- `pdfinfo` on both CVs: Author is the owner's name (intended),
  Producer is ReportLab, no JavaScript, no forms, no embedded files,
  no custom metadata. The visible content includes the public contact
  email, which is intentional for a CV. No changes made.

### F12 - Info - Clean results worth recording

- Secrets scan: no API keys, tokens, private keys or passwords found
  in the working tree (excluding `node_modules`, `dist`, `.git`) and
  none in the last 200 commits of git history (388 commits total).
  `.gitignore` already covers `.env`, `.env.*`, `.dev.vars` and
  `.wrangler/`. No `.env` files exist in `public/`.
- Sourcemaps: `vite.config.js` sets `sourcemap: false`; the built
  `dist/` contains zero `.map` files. No change needed.
- Code patterns: no `dangerouslySetInnerHTML`, no `innerHTML`, no
  `eval`, no `document.write`, no `javascript:` URLs, no inline event
  handlers in built HTML.
- Links: all 25 `target="_blank"` links in the built HTML carry
  `rel="noreferrer"`. External links point only to GitHub, LinkedIn,
  Instagram, Resend (privacy page), and the owner's own project demos.
- External resources: none. No Google Fonts or any remote script,
  style, font or image; everything is self-hosted, so no self-hosting
  remediation is required.
- Mixed content: no `http://` resource references in built HTML.
- Routing: `_routes.json` limits functions to `/api/*`; `_redirects`
  now contains only the two SPA fallbacks.

## Client contract (for the design team)

The API contract is documented at the top of `functions/api/contact.js`.
In short: the client sends `formStartedAt`; 429 and 409 show friendly
PT/EN messages without opening the mailto fallback; 403, 413 and 415
show a generic message without mailto; only 5xx responses and network
failures open the mailto fallback. At audit time the design team had
already applied exactly this handling in `src/App.jsx` (sends
`formStartedAt`, maps 429/409/403/413/415 without mailto, mailto only
on 5xx and network errors, with PT-PT strings in `t.formErrors`). The
end-to-end browser test in `scripts/test-csp.mjs` verifies the current
client against the new endpoint. No further client change is required
for this phase.

## Tests performed

Full output: `docs/security-test-output.txt`.

1. `node scripts/test-contact-security.mjs` - 41 passed, 0 failed.
   Covers: valid submission (200, exactly one Resend call, `reply_to`
   and fixed `From` preserved); hourly rate limit (4th accepted
   submission in an hour returns 429 with `Retry-After`); 20-second
   cooldown; duplicate detection including case/whitespace
   normalization and expiry after 10 minutes; timing drops (too fast,
   invalid value) with zero Resend calls; absent `formStartedAt`
   allowed; honeypot silent drop; 413 oversized body; 415 wrong
   Content-Type; 403 cross-site Origin and absent-Origin allowed; 405
   for GET on both entry points; CRLF/Bcc header injection sanitized;
   400 malformed JSON; 503 missing key without consuming quota; Resend
   500 mapped to a generic 502 without provider details and without
   consuming quota; validation failures; forged `X-Forwarded-For`
   cannot bypass the cooldown.
2. `node scripts/test-csp.mjs` - 13 passed, 0 failed. Serves `dist/`
   with the exact headers from `public/_headers`, routes
   `/api/contact` to the real function with Resend stubbed, and drives
   Chromium: home, case page and privacy page render; the inline theme
   script executes (body class set, proving the hashes work); the
   contact form submits successfully end-to-end with exactly one
   stubbed Resend call; zero CSP violations in the console; zero
   uncaught page errors; CSP, HSTS and nosniff headers present on the
   wire.
3. `node scripts/verify-csp-hashes.mjs` - 3 of 3 inline script hashes
   allowed by the CSP.
4. `npm run build` - production build, asset verification and theme
   contrast checks pass; zero `.map` files in `dist/`.
5. Manual audit checks: secrets grep over the working tree and
   `git log -p` for the last 200 commits; `npm outdated`; `pdfinfo`
   and `strings` on both CVs; greps for unsafe DOM APIs,
   `target="_blank"` without `rel`, `javascript:` URLs, storage keys,
   external resources and mixed content; privacy page read against the
   implementation.

## Tests not performed, with reasons

- `npm audit`: the registry policy denied the audit endpoint.
  Exact error: `403 Forbidden - POST https://registry.npmjs.org/-/npm/v1/security/audits/quick - policy_denied`
  (`policy: zz_managed_internal_spaces_package_registries`). A manual
  dependency review was performed instead (F6).
- Live verification on Cloudflare: the changes are committed locally
  and not yet published by the coordinator, so production headers
  could not be checked against the real edge. The local harness applies
  the identical `_headers` rules. After publishing, re-check with
  `curl -I https://16alves02.pages.dev/` and confirm the CSP, HSTS and
  cache headers, then run one real form submission.
- Multi-isolate rate-limit behaviour: cannot be reproduced locally;
  the in-memory design is documented as best-effort (F1).
- Load or stress testing: out of scope for a personal portfolio and
  would mostly test Cloudflare, not this code.
- Turnstile verification: requires account-side setup by the owner
  (follow-ups below).

## Remaining risks

- Distributed or slow-drip spam can still pass the in-memory limiter
  until the dashboard rule and Turnstile exist. Impact is bounded:
  worst case is inbox noise and Resend free-tier quota use, not data
  exposure.
- The Resend test sender (`onboarding@resend.dev`) only delivers to
  the account owner's inbox. Verifying a real domain later improves
  deliverability but makes the form a more attractive spam relay
  target; keep the rate limits and add Turnstile before or together
  with domain verification.
- CSP `style-src 'unsafe-inline'` (F7) and hash coupling (F8) are
  accepted, documented trade-offs with concrete future fixes.
- The endpoint trusts `CF-Connecting-IP`. That is correct on
  Cloudflare Pages; if the function is ever moved behind another
  proxy, revisit the identity source.

## Follow-ups requiring Leonardo's Cloudflare access

### 1. Dashboard rate limiting rule (do this first)

Cloudflare dashboard, zone or Pages project for 16alves02.pages.dev,
Security, WAF, Rate limiting rules, Create rule:

- Rule name: `contact-form-abuse`
- Match: URI Path equals `/api/contact` AND Request Method equals
  `POST`
- Characteristics: IP address
- Threshold: 5 requests per 1 minute (free-plan periods are limited;
  if 1 minute is unavailable, use the closest period and keep the
  threshold at 5)
- Action: Block for 10 minutes (Managed Challenge is a softer
  alternative if false positives appear)
- This sits in front of the function, so blocked requests never reach
  Resend and never consume function invocations.

### 2. Turnstile on the contact form

1. Dashboard, Turnstile, Add site: hostname `16alves02.pages.dev`
   (plus the custom domain later), widget mode Managed.
2. Store the secret key as a Pages environment variable
   `TURNSTILE_SECRET_KEY` (Settings, Variables and secrets). The site
   key is public and goes into the form markup.
3. Code change (separate task): render the widget in the form, send
   the token as `turnstileToken`, and verify it server-side against
   `https://challenges.cloudflare.com/turnstile/v0/siteverify` before
   the rate-limit step; reject failures with 403
   `{ error: 'challenge_failed' }`.
4. CSP additions at the same time: `script-src` and `frame-src` and
   `connect-src` need `https://challenges.cloudflare.com`.
5. Update the privacy page first (F9, item 2).

### 3. Cloudflare Web Analytics (optional)

Dashboard, Web Analytics, add the site. It is cookieless and needs no
consent banner in most interpretations, but update the privacy page
wording that currently says no analytics tools are used (F9, item 3).
If the beacon is injected by Cloudflare automatically, add
`https://static.cloudflareinsights.com` to `script-src` and
`https://cloudflareinsights.com` to `connect-src`, then re-run
`scripts/test-csp.mjs` against production.

### 4. HSTS preload (only with a custom domain)

Do not preload the `pages.dev` subdomain. If a custom domain is added
later, consider `preload` after the site has run HTTPS-only for a few
weeks, and submit at hstspreload.org. Preload is hard to undo; treat
it as a deliberate, separate decision.

### 5. Dependency updates

Update react and react-dom to 19.3.1 and the minor-version packages
(F6), then re-run `npm run build`, `scripts/verify-csp-hashes.mjs`
and `scripts/test-csp.mjs`.

## Incident response and credential rotation

If spam floods the inbox:

1. Enable the dashboard rate-limiting rule above (or tighten it to
   2 requests per minute) - this stops traffic before the function.
2. If abuse continues, temporarily set `CONTACT_TO` to a throwaway
   inbox or remove `RESEND_API_KEY` in Pages settings; the form then
   returns 503 and the client offers the mailto fallback, so the site
   stays usable while the attack is handled.
3. Check the function logs (Pages, project, Functions, Logs) for the
   structured `contact` events: `rate_limited` and `timing_drop`
   counts show the attack shape without exposing message content.

Rotating the Resend API key:

1. Resend dashboard, API Keys, create a new key with sending
   permission only.
2. Cloudflare Pages, project, Settings, Variables and secrets: update
   `RESEND_API_KEY` to the new value (Production environment), then
   redeploy (Deployments, Retry deployment, or push any commit).
3. Send one test message through the live form and confirm delivery.
4. Back in Resend, delete the old key. Never commit keys to git; the
   repository scan in this audit confirms none are present.

If a key is ever suspected leaked (for example pasted into a chat or
issue): rotate immediately using the steps above, then check the
Resend dashboard sending logs for unknown volume.

## Files changed by this audit

- `functions/api/contact.js` - hardened endpoint (F1, F3, F4).
- `public/_headers` - security headers and cache rules (F2).
- `public/_redirects` - dead `/admin` rules removed (F5).
- `scripts/test-contact-security.mjs` - 41 endpoint security tests.
- `scripts/test-csp.mjs` - browser-level CSP and form verification.
- `scripts/verify-csp-hashes.mjs` - CSP hash drift guard (F8).
- `docs/security-test-output.txt` - recorded test output.
- `docs/SECURITY-AUDIT-2026-12-08.md` - this report.


## Addendum - 2026-12-14: Turnstile and deployment status

- The contact form now renders Cloudflare Turnstile and sends its token to
  `POST /api/contact`. The Pages Function verifies the token with Siteverify,
  requires the `portfolio-contact` action and an approved Pages hostname, and
  fails closed if the secret is missing, the token is invalid/replayed, or
  Siteverify is unavailable.
- The CSP explicitly allows `https://challenges.cloudflare.com` in
  `script-src`, `connect-src` and `frame-src`. The challenge script and
  iframe are therefore not blocked by the site's restrictive policy.
- The Turnstile widget and private secret are configured in Cloudflare Pages
  production and preview environments. The latest preview build completed
  successfully; production remains on its previous deployment.
- A distributed WAF rate-limit rule cannot be attached to the shared
  `pages.dev` hostname because the Pages project has no Cloudflare zone.
  The existing per-isolate counter remains best-effort. A custom domain
  attached to a Cloudflare zone is required for a zone-level rule.
- The contact security script and browser CSP harness were updated to mock
  Turnstile and Siteverify. `verify:all` now includes the contact regression
  suite and CSP hash verification. The updated Node and browser suites were
  not executed in this session; the successful Pages preview confirms the
  production build compiles.
- User-supplied name and message values remain HTML-escaped before inclusion
  in the Resend HTML body. The contact security suite adds an XSS regression
  case.


## Addendum - 2026-12-14: Analytics disabled and accessibility regression guard

- Cloudflare Web Analytics was disabled in the Pages project configuration. Both `web_analytics_tag` and `web_analytics_token` are unset.
- The Content Security Policy no longer allows `static.cloudflareinsights.com` or `cloudflareinsights.com`; Turnstile remains explicitly allowed.
- The privacy policy continues to state that the portfolio does not use analytics tools. The policy revision date and sitemap last-modified dates for the homepage and privacy page were updated.
- Reveal motion no longer fades text from zero opacity. Text remains fully visible while the subtle vertical movement runs, avoiding transient contrast failures during rendering and automated accessibility checks.
- The theme verification script now guards this visibility rule against regression.

- The Turnstile privacy notice now identifies the technical signals Cloudflare may process and links its Turnstile Privacy Addendum and Cookie Policy. The widget is lazy-loaded only when the contact area approaches the viewport, reducing unnecessary third-party requests on ordinary visits.

- The first production Lighthouse run after deployment found one mobile-only contact/footer overlap and an invalid ARIA label on the Turnstile container. The contact section no longer uses intrinsic content-visibility sizing, and the widget container now has a valid labelled group role. A mobile browser regression check verifies the footer target no longer overlaps the contact fallback link.
