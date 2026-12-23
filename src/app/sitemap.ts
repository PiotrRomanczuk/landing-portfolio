import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

// Blog closed 2026-10-03 (redirects to /), so no /blog, post or tag entries.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE_URL, lastModified: new Date(), priority: 1.0 },
    { url: `${BASE_URL}/en`, lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/portfolio`, lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/cv/fullstack`, lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/cv/frontend`, lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/cv/backend`, lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/cv/devops`, lastModified: new Date(), priority: 0.8 },
  ];
}
