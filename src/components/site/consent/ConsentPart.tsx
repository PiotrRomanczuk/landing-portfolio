"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/data/locale";
import { useConsent } from "@/lib/consent";
import { ConsentQuestion } from "./ConsentQuestion";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * The part of a page in which the question about cookies, asked once, sticks to the bottom of the window. The first screen, the
 * board and the contact stand outside it, so they are never covered. Without a GA ID there is nothing to agree to.
 */
export function ConsentPart({ locale, children }: { locale: Locale; children: ReactNode }) {
  const consent = useConsent();
  const isAsking = Boolean(GA_ID) && consent === null;
  return (
    <div className={isAsking ? "asking" : undefined}>
      {children}
      {isAsking ? <ConsentQuestion locale={locale} /> : null}
    </div>
  );
}
