import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Providers } from "@/components/Providers";
import { GoogleAnalytics } from "@/components/consent/Analytics";
import { CloudflareBeacon } from "@/components/consent/CloudflareBeacon";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { THEME_SCRIPT } from "@/components/v5d/theme";
import "./globals.css";
import { siteFontVariables } from "@/fonts/site";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Piotr Romańczuk | Product Owner",
  description:
    "Product Owner with an engineering background in Warsaw, Poland. I also build and run production web apps end-to-end — Next.js and .NET on top; Linux, monitoring, and CI/CD underneath.",
  keywords: [
    "product owner",
    "fullstack engineer",
    "software developer",
    "DevOps",
    "AI-assisted development",
    "Claude Code",
    "React",
    "Next.js",
    "TypeScript",
    ".NET",
    "Warsaw",
  ],
  authors: [{ name: "Piotr Romańczuk" }],
  openGraph: {
    title: "Piotr Romańczuk | Product Owner",
    description:
      "I make products that survive their first users — and run the infrastructure underneath.",
    type: "website",
    locale: "en_US",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "Piotr Romańczuk | Product Owner",
    description:
      "I make products that survive their first users — and run the infrastructure underneath.",
  },
  metadataBase: new URL(SITE_URL),
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Before the first paint, so the portfolio never starts in the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="dns-prefetch" href="https://formspree.io" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Piotr Romańczuk",
              // ASCII spelling recruiters type into search — ties both to one person.
              alternateName: "Piotr Romanczuk",
              jobTitle: "Product Owner",
              worksFor: { "@type": "Organization", name: "Iliard" },
              url: SITE_URL,
              email: "mailto:p.romanczuk@gmail.com",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Warsaw",
                addressCountry: "PL",
              },
              sameAs: ["https://github.com/PiotrRomanczuk"],
            }),
          }}
        />
      </head>
      <body
        className={`${siteFontVariables} font-sans antialiased selection:bg-primary/30 selection:text-white`}
      >
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
        <CookieBanner />
        <GoogleAnalytics />
        <CloudflareBeacon />
      </body>
    </html>
  );
}
