# Deployment notes

## Cloudflare Pages

- **Project:** `16alves02`
- **Repository:** `16alves02/16alves02.com`
- **Production branch:** `main`
- **Production URL:** https://16alves02.pages.dev
- **Framework:** Vite + React
- **Root directory:** `/`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variables:** none required for the static site
- **Node.js:** pinned to 22.23.4 via `.node-version`

Cloudflare Pages is connected to GitHub. Merges into `main` trigger production deployments; pull requests create preview deployments. The canonical URL, Open Graph URL, sitemap and public portfolio links must use `https://16alves02.pages.dev`.

The contact form posts to a Cloudflare Pages Function (`functions/api/contact.js`) that validates the submission and emails it to `16alves02@gmail.com` through Resend. Set `RESEND_API_KEY` as a Pages secret (Settings > Variables and secrets); optionally set `CONTACT_TO` and `CONTACT_FROM`. Until a domain is verified in Resend, `CONTACT_FROM` must stay on the resend.dev test sender, which only delivers to the Resend account owner's inbox. If sending fails, the form falls back to opening the visitor's email app with the message pre-filled. No database, CMS, admin area or Supabase project is required.

No Wrangler configuration file is needed for this static Vite deployment.

## Local validation

```bash
npm ci
npm run build
npm run verify:theme
npm run verify:production
npm run preview
```

The production build is generated in `dist/`. Before release, verify the homepage, privacy page, terms page and 404 page in both themes. Check keyboard navigation, reduced-motion behavior, mobile and desktop layouts, CV downloads, external project links and the contact form.

## Production checklist

- [ ] Confirm the latest `main` commit has a successful Cloudflare Pages production deployment.
- [ ] Verify `/`, `/privacy.html`, `/terms.html`, `/sitemap.xml`, `/robots.txt`, both CV downloads and a deliberately missing path in production. The missing path must return HTTP 404.
- [ ] Submit a real contact-form test and confirm the message arrives at `16alves02@gmail.com`.
- [ ] Run Lighthouse on the deployed production URL for Performance, Accessibility, Best Practices and SEO. The `.github/workflows/lighthouse-production.yml` workflow waits for the current release marker and uploads the JSON report as a GitHub Actions artifact. Record the actual results; do not claim 100/100 without a completed test.
- [ ] Re-submit `/sitemap.xml` in Google Search Console after deployment and inspect the sitemap report.
