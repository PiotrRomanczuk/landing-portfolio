---
created: 2024-11-01
updated: 2026-12-23
---

# romanczuk.online — Personal Portfolio

[![ci](https://github.com/PiotrRomanczuk/landing-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/PiotrRomanczuk/landing-portfolio/actions/workflows/ci.yml)

Business card and portfolio for Piotr Romanczuk — Product Owner with a fullstack background (Next.js / .NET) who also runs the infrastructure underneath. Based in Warsaw, Poland.

**Live:** [romanczuk.online](https://romanczuk.online)

## What's here

- **Business card** at `/` (Polish) and `/en` — phone, e-mail, "Save contact" (`/kontakt.vcf`, vCard 3.0) and tiles for Vector Digital, portfolio, English tutoring, guitar lessons and Strummy. All copy and contact data live in `src/data/card.ts`; set `VECTOR_DIGITAL_URL` / `STATUS_URL` there once those sites exist. Five full-width rows sit between six guitar strings that ring under the mouse; each row plays a small GSAP scene on scroll (`cardStrings.ts`, `cardScroll.ts`), all of it off with reduced motion. Installable on the iPhone home screen (`manifest.ts`, `apple-icon.tsx`); printable QR in `public/qr-romanczuk-online.svg` (`npm run qr`).
- **Portfolio** (`v5d`) at `/portfolio` — editorial/terminal aesthetic with a command palette (`⌘K`), scroll-spy anchor rail, theme persistence, and a Konami code.
- **Live GitHub stats** — last push, 30-day/7-day contribution counts, and per-repo stars are fetched server-side with hourly ISR (`src/lib/data/github-activity.ts`), so the hero can never show months-stale numbers. A build-time snapshot (`scripts/fetch-github-data.mjs`) is the offline fallback and feeds the contribution heatmaps; a tokenless run refuses to overwrite dense GraphQL data with the public-events view.
- **Project detail cards** — every work row opens a modal with an extended write-up, highlight bullets, metrics, and links (Esc / backdrop close, scroll lock).
- **Blog (closed 2026-10-03)** — `/blog/*` redirects to `/` (`next.config.ts`); the code and the posts in Sanity stay as an archive. `/api/draft` previews end on `/` too, so read posts in the Studio (`/studio`). Sanity-backed, with portable-text code blocks, callouts, pull quotes, per-post OG images, RSS, and tag pages. Posts are seeded by idempotent scripts (`scripts/seed-*-post.ts`) and promoted from drafts with `scripts/publish-drafts.ts`.
- **Fail-open scroll reveals** — content is server-rendered visible and only hidden after the first painted frame, so no-JS visitors, crawlers, print, and full-page screenshots always see the work section (`src/components/v5d/Reveal.tsx`).
- **CV** — downloadable PDF printed from `scripts/cv.html` by `scripts/generate-cv-pdf.mjs` (commit the HTML, the PDF and `scripts/cv.stamp.json` together; `e2e/cv-facts.spec.ts` checks the three agree) plus `/cv/<variant>` pages.

## Tech stack

- **Framework:** Next.js 16 (App Router, React 19), TypeScript
- **Styling:** Tailwind CSS 4 + hand-rolled CSS for the v5d landing
- **CMS:** Sanity (embedded Studio at `/studio`)
- **Data:** GitHub GraphQL + REST APIs with ISR revalidation
- **Deployment:** Vercel

## Local development

```bash
npm install
npm run dev            # http://localhost:3000
```

Quality gates (all must pass before committing):

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Data & content commands

```bash
npm run data:github                 # refresh the GitHub snapshot (set GITHUB_TOKEN for full data)
npm run screenshots:projects        # re-capture project screenshots via Playwright
node scripts/generate-cv-pdf.mjs    # print scripts/cv.html to the CV PDF (needs Chromium: npx playwright install chromium)
npx sanity exec scripts/seed-<name>-post.ts --with-user-token   # (re)seed a post as a draft
npx sanity exec scripts/publish-drafts.ts --with-user-token     # promote drafts to published
```

## Structure

```
src/
  app/(card)/          # business card: / (PL) and /en
  app/(main)/          # /portfolio + blog routes, v5d styles
  app/kontakt.vcf/     # vCard download
  components/card/     # BusinessCard, CardTile, CardVisual, motion (card*.ts), card.css
  data/card.ts         # card copy (PL/EN), contact data, vCard builder
  components/v5d/      # current landing (V5DLanding, ProjectDetail, projects data, Reveal, mocks)
  lib/data/            # github-activity (ISR fetch), github-counts (GraphQL calendar)
  sanity/              # schema, client, GROQ queries
scripts/               # data fetchers, screenshot capture, blog seed/publish
```
