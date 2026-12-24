import type { Metadata } from "next";
import V5DLanding from "@/components/v5d/V5DLanding";
import { getGithubActivity } from "@/lib/data/github-activity";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  openGraph: { url: `${SITE_URL}/portfolio` },
};

export default async function Page() {
  // Blog closed 2026-10-03 → no Writing section (V5DLanding hides it for an empty list).
  const activity = await getGithubActivity();
  // One clock reading on the server: hydration reuses it instead of the visitor's clock (see V5DLanding's renderedAt).
  const now = new Date();
  const stamp = now
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toLowerCase();
  return <V5DLanding posts={[]} activity={activity} stamp={stamp} renderedAt={now.getTime()} />;
}
