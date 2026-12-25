---
created: 2026-12-23
updated: 2026-12-25
---

# Fonts

Self-hosted Google Fonts files, loaded with `next/font/local`. The Google loader of `next/font` made
builds fail ("queries have exactly one entry") whenever Google answered with `/l/font?kit=…` URLs.

| Files (`files/`) | Version | Axis | Licence |
| --- | --- | --- | --- |
| `inter-*` | 4.001 | wght 100–900 | `licenses/OFL-Inter.txt` |
| `jetbrains-mono-*` | 2.211 | wght 400–800 | `licenses/OFL-JetBrainsMono.txt` |
| `newsreader-*`, `newsreader-italic-*` | 1.003 | wght 200–800 | `licenses/OFL-Newsreader.txt` |
| `special-gothic-*` | 1.011 | wght 400–700 | `licenses/OFL-SpecialGothic.txt` |
| `special-gothic-condensed-one-*`, `special-gothic-expanded-one-*` | 1.010 | one weight | `licenses/OFL-SpecialGothic.txt` |

- The files are the unmodified `latin` and `latin-ext` subsets served by Google Fonts on 2026-12-23
  (Special Gothic: 2026-12-25).  Cyrillic, Greek and Vietnamese are left out: the site does not use them.
- `gothic.ts` serves the site itself (home, IMS, CV), `site.ts` the closed blog and the old portfolio.
- `share/` holds full TTF files of Special Gothic: the generator of share pictures (`src/app/og`) cannot read WOFF2.
- Renaming a const in these files changes its font family. Rename it in the matching `*Ext` call too,
  or Polish letters fall back to Arial without any build error.
- Updating a font: replace both subset files and copy the `unicode-range` values from Google's CSS.
