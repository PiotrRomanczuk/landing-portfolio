"use client";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

/** Event names to mark as key events in GA4 (Admin → Events). */
export type TrackedEvent = "contact_click" | "cv_download" | "vcard_download" | "outbound_click";

/** Without consent gtag is never loaded, so the call is a no-op. */
export function track(event: TrackedEvent, params: Record<string, string> = {}) {
  window.gtag?.("event", event, params);
}

/** Maps a clicked link to the event worth reporting, or null for plain navigation. */
export function eventForHref(href: string): TrackedEvent | null {
  if (/^(mailto:|tel:|https:\/\/wa\.me\/)/.test(href)) return "contact_click";
  if (href.endsWith(".vcf")) return "vcard_download";
  if (href.endsWith(".pdf")) return "cv_download";
  // The host itself, not the whole address: a prepared message may mention this site.
  if (/^https?:\/\//.test(href) && new URL(href).host !== window.location.host) return "outbound_click";
  return null;
}
