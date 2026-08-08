# Aaryan Patel — Premium Consulting Digital Experience

A production-ready personal brand platform for **Aaryan Patel**, a Business
Administration professional specializing in **Banking & Finance** — with
experience across business analysis, market research, research operations,
reporting and leadership.

The site is not a resume and not a template. It is a designed digital
identity built around one thesis: **Research → Analysis → Strategy → Execution.**

---

## What's inside

| Area | Details |
| --- | --- |
| Experience | Cinematic hero with masked reveals, rotating roles, magnetic CTAs, ambient light + particles, premium preloader, Lenis smooth scroll, GSAP scroll choreography, custom cursor |
| Story | Seven-act narrative: Introduction → Perspective → Foundation → Experience → Capability → Credentials → Connection |
| Contact | Working contact form → server validation (zod) → spam protection (honeypot, rate limits) → database record → Resend email notification |
| Inbox | Protected `/dashboard` lists contact submissions with status management |
| Resume | `/resume` renders a print-ready single page from the same verified data; "Download PDF" uses print-to-PDF |
| Content | All content lives in `src/data/*` — a single source of truth |
| SEO | Meta + Open Graph + Twitter cards + Person JSON-LD, `robots.txt`, `sitemap.xml` |
| Accessibility | WCAG-minded: skip link, focus states, semantic landmarks, keyboard navigation, `prefers-reduced-motion` support throughout |
| Integrity | **No invented content.** No fake clients, metrics, awards, testimonials or projects. Unsupported claims are omitted. |

## Stack

This project adapts the original Next.js + PostgreSQL/Prisma spec to the
Freebuff stack, preserving every behavior:

| Spec (original) | Implemented as |
| --- | --- |
| Next.js App Router | Vite + React 19 + TypeScript |
| PostgreSQL + Prisma | **Convex** (reactive document database) |
| `POST /api/contact` | Convex **HTTP action** at `POST /contact` (`src/convex/contact.ts`) |
| Email provider | **Resend** (`src/convex/sendEmail.ts`, Node runtime, server-side key only) |
| `GET /api/health` | Contact endpoint returns predictable statuses; diagnostics stay server-side |
| Data files | `src/data/*` (`personal`, `education`, `experience`, `skills`, `credentials`, `projects`, `navigation`) |
| Motion | GSAP (ScrollTrigger) + Framer Motion + Lenis |
| Validation | zod (shared client + server) |

### Database (Convex) schema

- `contacts` — name, email, subject, message, status, `ipHash` (SHA-256, salted), userAgent, `emailStatus`, timestamps
- `projects` — full case-study model (empty in V1; ready for future content)
- `credentials` — credential records (populated later if DB-driven)
- `siteSettings` — key/value store for future CMS-driven content

## Getting started

```bash
bun install
bun convex dev --once   # codegen + typecheck backend
bun tsc -b --noEmit     # typecheck
bun run dev             # start the dev server
```

> In Freebuff, the dev server and Convex are managed automatically; edit files
> and the preview picks them up.

## Environment variables

Secrets are managed in the platform **Keys/API keys** UI — never in committed
files, never client-side.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_CONVEX_URL` | Yes (managed) | Convex deployment URL for the realtime client |
| `CONVEX_SITE_URL` | Yes (managed) | Convex site URL (HTTP actions) |
| `RESEND_API_KEY` | No* | Enables the contact notification email (*without it, messages are still stored; the form still works) |
| `CONTACT_EMAIL` | No | Email recipient for notifications (defaults to `aarpatel2006a@gmail.com`) |

**Site URL** — `src/data/personal.ts → site.siteUrl` (used by canonical
tags, sitemap, JSON-LD). Replace the placeholder with your real domain.

## Email configuration (Resend)

1. Create a key at **resend.com/api-keys** and add it as `RESEND_API_KEY`.
2. Set `CONTACT_EMAIL` (optional).
3. Verify a domain in Resend and change the `from` sender in
   `src/convex/sendEmail.ts` (default `onboarding@resend.dev` only delivers
   to the account owner's inbox).

Each backend step is independent: database insert always happens; email
delivery is recorded separately (`sent` / `not_configured` / `failed`) and
never falsely claimed.

## Content model — adding a project later

Add verified case studies to `src/data/projects.ts` (or the `projects`
table). The schema supports the full consulting narrative: business problem,
context, research, analysis, approach, solution, outcome, learnings, tools,
gallery, URLs, `featured`/`published`.

## Security

- Server-side zod validation on every submission (client is never trusted)
- Honeypot field — spam silently dropped
- Rate limiting: per-email interval (60s) + per-IP window (6 / 10 min), keyed on salted SHA-256 hashes
- Payload size guard (16 KB) and content-length pre-check
- No secrets in the client bundle; keys read from `process.env` in the Node runtime only
- No stack traces / database errors ever exposed to users

## Accessibility

- Skip-to-content link, semantic landmarks, logical heading order
- Visible focus states everywhere; full keyboard support (nav, skills, credentials, forms)
- Custom cursor, parallax, particles, preloader and smooth scroll all disabled under `prefers-reduced-motion` and on touch devices
- Target: WCAG 2.2 AA

## Deployment (Vercel)

1. Push the repo to GitHub/GitLab and import into Vercel (framework: **Vite**, build `bun run build`, output `dist`).
2. Add env vars: `VITE_CONVEX_URL`, `CONVEX_SITE_URL`, `RESEND_API_KEY`, `CONTACT_EMAIL`.
3. Update `src/data/personal.ts → site.siteUrl` and `public/robots.txt` + `public/sitemap.xml` to the production domain (canonical, `og:image`, and JSON-LD URLs all derive from these).
4. Deploy — no database migrations are needed (Convex schema is versioned with the deployment).

### Replacing the portrait & resume asset

- **Portrait:** the hero uses a designed monogram card. To add a real portrait, drop the image in `public/images/` and swap the card contents in `src/components/portfolio/Hero.tsx` (keep the glass frame + restrained tilt).
- **PDF resume:** `/resume` renders from verified data with print-to-PDF. To ship a static file instead, add `public/resume/Aaryan-Patel-Resume.pdf` and point the resume links at it.
- **Share image:** `public/og-image.svg` is the social card. LinkedIn/X/Facebook don't rasterize SVG reliably — export it as a 1200×630 PNG (`public/og-image.png`) at launch and point `og:image` / `twitter:image` in `index.html` at the PNG.

## QA checklist

- [ ] Every nav item scrolls to its section
- [ ] Contact form: empty, invalid, oversized, honeypot-filled, rapid-repeat submissions all handled
- [ ] Success state animates; notification status reported honestly
- [ ] Inbox shows messages with working status actions
- [ ] `/resume` prints to a clean single page
- [ ] No horizontal scroll at 320–1920 px
- [ ] Reduced-motion mode: everything readable, nothing animating
- [ ] Keyboard-only: nav, skills, credentials dialog, forms all usable
- [ ] No console errors; production build succeeds
