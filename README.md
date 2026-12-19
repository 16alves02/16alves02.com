> **Idioma / Language:** [English](README.md) · [Português (Portugal)](README.pt-PT.md)

# Leonardo Alves - Software Development Student | Web, Mobile & Backend

[![Live site](https://img.shields.io/badge/live-16alves02.pages.dev-FF6B00?style=flat-square)](https://16alves02.pages.dev)
[![Build](https://img.shields.io/github/actions/workflow/status/16alves02/16alves02.com/ci.yml?branch=main&style=flat-square&label=build)](https://github.com/16alves02/16alves02.com/actions)

A bilingual portfolio for Leonardo Alves, a Software Development student at Escola Superior Aveiro Norte, University of Aveiro, presenting web, mobile and backend projects.

I build software. I explore ideas. I solve problems.

**Live site:** https://16alves02.pages.dev  
**GitHub:** https://github.com/16alves02  
**LinkedIn:** https://www.linkedin.com/in/16alves02/  
**Contact:** 16alves02@gmail.com

## About

Software Development student currently completing a CTeSP at Escola Superior Aveiro Norte, University of Aveiro (2025-2027). I develop applications, backend systems and digital products, combining software development, analytical thinking and creativity.

## Current objective

Available for a **680-hour curricular internship** starting February 2027. On-site only in Oliveira de Azeméis and surroundings within 15 km; Aveiro, Porto and Coimbra only hybrid or remote. A paid opportunity is preferred.

## Technical focus

- **Frontend:** JavaScript, TypeScript, HTML, CSS, React, Next.js and Vite
- **Backend:** PHP, REST APIs and Ktor
- **Data:** MySQL, MariaDB, PostgreSQL and Redis
- **Tools:** Git, GitHub, Docker Compose (local development), Prisma and BullMQ

The technologies listed here are used across different projects and at different levels of experience. Each project description identifies its own stack.

## Selected projects

- **SaborGest** - Academic management system for small food businesses, combining a PHP web panel, REST API, relational database and Kotlin Android kiosk. Covers employee and shift management, attendance and stock workflows. In development; not production-ready. **Source code is private.** See the [case study](https://16alves02.pages.dev/projects/saborgest.html).
- **RunLattice** - Workflow automation prototype with authenticated workspaces, a visual editor, Redis/BullMQ execution, integrations, signed inbound webhooks, scheduled triggers and reviewable AI workflow plans. Early-stage and not production-ready.
- **RAW.** - Card-based social game with three modes, a library of cards and prompts in six languages. A web PWA and itch.io demo are available; source code is private.
- **MRDR.** - Original crime-deduction game with procedural cases, evidence, suspects, timelines and connected clues. A public web preview is available; signed Android distribution and iOS validation remain pending.
- **HOOP** - Academic basketball-store frontend built with React and TypeScript. Includes product discovery, search, filters, favourites, cart and simulated checkout. It does not process real purchases.
- **CUTTING CREW** - Demonstration website proposal for a barbershop in Cucujães, built with React, TypeScript and Vite. It is a proposal that has not been adopted by the business, not a client website or an official published website. See the [demo prototype](https://cutting-crew-16alves02-demo.vercel.app).
- **Basket Hub** - Academic group project for basketball management, covering teams, players, games, events, registrations, venues, organisers, sponsors, standings and statistics. Built with Kotlin, Ktor, Thymeleaf, Exposed and H2. It is group coursework, not individual-only work, and is not production-ready.
- **Tocadiscos Editora** - Academic team CLI application for managing a fictional music publisher catalogue, with search, royalty calculations, financial reports, audio playback and reversible change history.
- **Nova Imagem by Maura Pereira** - Website demo prototype for a hair salon, with service information, gallery, opening hours and direct contact. It is a demonstration, not a published client website; details still need confirmation with the salon.

Additional academic and personal work includes Two of Hearts, Todo App and ArraySorting.

Project descriptions distinguish individual work, group coursework, prototypes, live demos and software that is not ready for production.

## Education

- **CTeSP in Software Development** - Escola Superior Aveiro Norte, University of Aveiro (2025-2027)
- **Professional Course in IT Systems Management and Programming** - Escola Secundária Dr. Serafim Leite (2020-2023)

## Experience

- Backend Development Intern - ClickBeauty / Alvocromático (Apr-Jul 2023)
- Web Development Intern - Associação Estamos Juntos (AEJ) (Jul 2022)
- CNC Machine Operator - Schmidt Light Metal Group (Feb 2025-May 2026)
- Store Assistant - MC (May-Aug 2024)

## Decisions worth noting

- **Honest project status:** every project is labelled as individual work, group coursework, prototype, live demo or not production-ready, so a reader never has to guess what is real.
- **No analytics or advertising:** the site collects nothing beyond the contact form, which keeps the privacy story simple and true.
- **Secrets stay server-side:** the contact form key lives in a Cloudflare Pages Function environment secret, never in the browser bundle.
- **Bilingual by default:** Portuguese and English content side by side, because the audience is both local employers and international teams.

## Portfolio implementation

The portfolio uses React, Vite, semantic HTML and CSS. It includes Portuguese and English content, light and dark themes, responsive navigation, project case studies, CV downloads and a contact form.

The contact form posts to a Cloudflare Pages Function that validates the submission and emails it through Resend; the Resend API key stays server-side as an environment secret. Submissions are handled by that provider and are subject to its privacy policy and processing practices. If sending fails, the form falls back to opening the visitor's email app with the message pre-filled. There is no database, CMS or admin area. The privacy notice documents the technical processing required to host and protect the site, Cloudflare Turnstile bot detection and Resend email delivery. No advertising or analytics service is configured.

## Local development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Build and validate:

```bash
npm run build
npm run verify:theme
npm run verify:production
npm run preview
```

The production build is generated in `dist/` and deployed with Cloudflare Pages. The current toolchain uses the supported Vite 6.4.6 patch line.

The bilingual CV PDFs are generated from `scripts/generate_cvs.py`. To regenerate them locally, install ReportLab with `python -m pip install reportlab` and run `python scripts/generate_cvs.py`. The `Regenerate CV PDFs` GitHub Actions workflow performs this update when the generator changes.
