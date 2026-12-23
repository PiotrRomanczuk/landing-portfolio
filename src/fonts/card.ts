import localFont from "next/font/local";

// Business card font. Kept apart from site.ts so only card pages load it.
// The two calls work as described in site.ts; both subsets are preloaded, the card is in Polish.

const instrumentSans = localFont({
  src: [
    { path: "./files/instrument-sans-latin.woff2", weight: "400 600", style: "normal" },
  ],
  variable: "--font-instrument",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const instrumentSansExt = localFont({
  src: [
    { path: "./files/instrument-sans-latin-ext.woff2", weight: "400 600", style: "normal" },
  ],
  variable: "--font-instrument-ext",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "instrumentSans" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const cardFontVariables = `${instrumentSans.variable} ${instrumentSansExt.variable}`;
