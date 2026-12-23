import localFont from "next/font/local";

// Self-hosted copies of the Google Fonts subsets, so a build never depends on Google's answer
// (see README.md here). Each family is two calls: latin is preloaded, latin-ext (Polish letters) is
// fetched only when a page needs it. next/font names a family after its const, so the font-family
// declared in an *Ext call must equal the latin const's name; otherwise "ł" falls back to Arial.
// next/font needs literal arguments, hence the repeated unicode-range values.

const inter = localFont({
  src: [
    { path: "./files/inter-latin.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const interExt = localFont({
  src: [
    { path: "./files/inter-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter-ext",
  adjustFontFallback: false,
  preload: false,
  declarations: [
    { prop: "font-family", value: "inter" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const jetbrainsMono = localFont({
  src: [
    { path: "./files/jetbrains-mono-latin.woff2", weight: "400", style: "normal" },
    { path: "./files/jetbrains-mono-latin.woff2", weight: "500", style: "normal" },
    { path: "./files/jetbrains-mono-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jetbrains",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const jetbrainsMonoExt = localFont({
  src: [
    { path: "./files/jetbrains-mono-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./files/jetbrains-mono-latin-ext.woff2", weight: "500", style: "normal" },
    { path: "./files/jetbrains-mono-latin-ext.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jetbrains-ext",
  adjustFontFallback: false,
  preload: false,
  declarations: [
    { prop: "font-family", value: "jetbrainsMono" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const newsreader = localFont({
  src: [
    { path: "./files/newsreader-latin.woff2", weight: "300 600", style: "normal" },
    { path: "./files/newsreader-italic-latin.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-newsreader",
  adjustFontFallback: "Times New Roman",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const newsreaderExt = localFont({
  src: [
    { path: "./files/newsreader-latin-ext.woff2", weight: "300 600", style: "normal" },
    { path: "./files/newsreader-italic-latin-ext.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-newsreader-ext",
  adjustFontFallback: false,
  preload: false,
  declarations: [
    { prop: "font-family", value: "newsreader" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const siteFontVariables = [
  inter,
  interExt,
  jetbrainsMono,
  jetbrainsMonoExt,
  newsreader,
  newsreaderExt,
]
  .map((font) => font.variable)
  .join(" ");
