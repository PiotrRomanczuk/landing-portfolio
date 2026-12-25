---
created: 2024-11-01
updated: 2026-12-25
---

# romanczuk.online

[![ci](https://github.com/PiotrRomanczuk/landing-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/PiotrRomanczuk/landing-portfolio/actions/workflows/ci.yml)

Personal site of Piotr Romańczuk, Product Owner at Iliard, in Polish and English.

**Live:** [romanczuk.online](https://romanczuk.online)

## What's here

- **Home** at `/` (Polish) and `/en`. A yellow sheet ruled like a timetable. The black date on the axis can be dragged, clicked or moved with the arrow keys, and the board below shows what was being done on that day and what really came next. Further down: Strummy with its real screens, a decision log, short ways out for students and small companies, and the contact under six strings that can be plucked.
- **IMS** at `/ims` and `/en/ims`: what is known and agreed about the system at Iliard. A chapter with no text is not on the page.
- **CV** at `/cv` and `/en/cv`: one A4 sheet. The PDFs in `public/` are printed from these pages (`npm run cv`).
- **Contact**: phones get WhatsApp, a call and "Save contact" (`/kontakt.vcf`, vCard 3.0); a mouse gets copy buttons; the form goes through `/api/card-message` to Formspree. A printable QR code is in `public/qr-romanczuk-online.svg` (`npm run qr`).
- **Share pictures** at `/og/pl` and `/og/en`.
- **Cookie question**: only when `NEXT_PUBLIC_GA_ID` is set. Nothing is loaded from Google before the answer, and the answer can be changed in the footer.
- **Closed since 2026-10-03: the blog.** `/blog/*` redirects to `/`; the code and the posts in Sanity stay as an archive, readable in the Studio (`/studio`).
- **Replaced on 2026-12-25: the portfolio.** `/portfolio` and `/cv/<variant>` redirect to the new pages. The old code (`components/v5d`, `lib/data`, GSAP) is still here until it is removed on purpose.

## Changing the content

Every sentence is data in `src/data`, both languages side by side. TypeScript refuses a text that exists in one language only.

| To change | Edit | Then |
| --- | --- | --- |
| a card or a marked day on the board | `board.ts` (dates), `board-copy.ts` (texts; `{dates}` puts in the dates of the card) | set `BOARD_REVIEWED` to today |
| a decision | `decisions.ts` | |
| the parts of Strummy, its screens, what the pen marks | `strummy.ts`, `src/assets/strummy` | |
| what may be said about IMS | `ims.ts` | |
| the CV | `cv.ts` | `npm run build && npm run start`, and in another window `npm run cv` |
| phone, e-mail, WhatsApp | `contact.ts` | print the CV again |

The board counts by itself: a card stands under "now" from its `from` date until its `to` date, under "next" or "later" on an earlier day, and plans (cards without dates) appear only under today.

## How it works without surprises

- Everything is in the HTML: without JavaScript the board shows today, crossed-out texts are crossed out, links work.
- `prefers-reduced-motion` gives the same page, still.
- The new pages use no animation library. The engine of the board (`components/site/board/engine`) moves the real cards in the document and carries them to their places with a small spring; page changes are CSS view transitions.
- "Today" is today in Warsaw. The home page is made anew every hour, and the browser corrects the date if the page is older.

## Local development

```bash
npm install
npm run dev            # http://localhost:3000
```

All of these must pass before a commit:

```bash
npm run lint
npx next typegen && npx tsc --noEmit
npm run build
npm run test:e2e       # PORT=<port> tests a site that is already running there
```

## Data and content commands

```bash
npm run cv                          # print both CV files from a built, running site (CV_BASE_URL, CHROMIUM_PATH)
npm run qr                          # draw the QR code again
npm run data:github                 # refresh the GitHub snapshot of the old portfolio (set GITHUB_TOKEN for full data)
npm run screenshots:projects        # capture the old portfolio's project screenshots
npx sanity exec scripts/seed-<name>-post.ts --with-user-token   # (re)seed a post as a draft
npx sanity exec scripts/publish-drafts.ts --with-user-token     # promote drafts to published
```

## Structure

```
src/
  app/(pl)/, app/(en)/      # one document per language: /, /ims, /cv and /en, /en/ims, /en/cv
  app/og/[lang]/            # share pictures
  app/kontakt.vcf/          # vCard
  app/(main)/, app/studio/  # closed blog, old portfolio, Sanity Studio
  components/site/          # the site: frame, home, board (with its engine), strummy, talk, ims, cv, consent, styles
  data/                     # all texts, dates and contact data
  lib/board/                # which card stands where on a given day
  lib/motion/               # the entrance, and respect for reduced motion
  lib/typography.ts         # one-letter words never end a line
  components/v5d/, components/blog/, lib/data/, sanity/   # old portfolio and closed blog
scripts/                    # CV printing, QR code, data fetchers, blog seeds
docs/manual-tests/          # what was checked by hand, one report per change
e2e/                        # Playwright tests
```

**Stack:** Next.js 16 (App Router, React 19), TypeScript, plain CSS for the site, Tailwind CSS 4 for the old pages, Sanity, Vercel.
