import type { Metadata } from "next";
import V5DLanding from "@/components/v5d/V5DLanding";
import { getGithubActivity } from "@/lib/data/github-activity";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  // A page-level openGraph replaces the root's as a whole: type and locale have to be repeated,
  // the image comes from opengraph-image.tsx next to this file.
  openGraph: { url: `${SITE_URL}/portfolio`, type: "website", locale: "en_US" },
};

export default async function Page() {
  // Blog closed 2026-10-03 → no Writing section (V5DLanding hides it for an empty list).
  const activity = await getGithubActivity();
  const stamp = new Date()
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toLowerCase();
  return <V5DLanding posts={[]} activity={activity} stamp={stamp} />;
}
