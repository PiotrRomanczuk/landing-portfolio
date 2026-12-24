// The portfolio page sets its own openGraph (it needs its own og:url), and a segment that does so
// no longer inherits the image generated at the root. Same picture, served for this segment.
export { default } from "@/app/opengraph-image";

export const runtime = "edge";
export const alt = "Piotr Romańczuk — Product Owner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
