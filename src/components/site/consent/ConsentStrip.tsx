"use client";

import type { Locale } from "@/data/locale";
import { useConsent } from "@/lib/consent";
import { ConsentQuestion } from "./ConsentQuestion";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Asked once. It sticks to the bottom of the window only inside the part of the page it stands in, so the first screen, the
 * board and the contact are never covered. Without a GA ID there is nothing to agree to.
 */
export function ConsentStrip({ locale }: { locale: Locale }) {
  const consent = useConsent();
  if (!GA_ID || consent !== null) return null;
  return <ConsentQuestion locale={locale} />;
}
