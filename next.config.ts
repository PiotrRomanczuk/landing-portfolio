import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site has one document per language, so a wrong address needs a page of its own (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  // www and the old Vercel alias land on the canonical domain. /studio stays on
  // the Vercel alias until romanczuk.online is added to Sanity's CORS origins.
  async redirects() {
    return [
      // 2026-10-03: personal blog closed — writing moves to the Vector Digital blog (not live yet).
      // Temporary (307) so the target can switch to the VD blog later. Posts stay in Sanity as an archive.
      { source: "/blog", destination: "/", permanent: false },
      { source: "/blog/:path*", destination: "/", permanent: false },
      // 2026-12-25: one site instead of a card, a portfolio and four CVs. Temporary (307) while the old code is still here.
      { source: "/portfolio", destination: "/en", permanent: false },
      { source: "/cv/:variant", destination: "/en/cv", permanent: false },
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www.romanczuk.online" }],
        destination: "https://romanczuk.online/:path*",
        permanent: true,
      },
      {
        source: "/:path((?!studio).*)",
        has: [{ type: "host" as const, value: "romanczuk.vercel.app" }],
        destination: "https://romanczuk.online/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
