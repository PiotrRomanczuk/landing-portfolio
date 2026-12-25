"use client";

import { useState } from "react";
import type { Locale } from "@/data/locale";
import { UI } from "@/data/ui";
import { ConsentQuestion } from "./ConsentQuestion";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Consent can be changed as easily as it was given: the same question opens right here, in the footer. */
export function CookieSettings({ locale }: { locale: Locale }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!GA_ID) return null;
  return (
    <>
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {UI[locale].footer.cookies}
      </button>
      {isOpen ? <ConsentQuestion locale={locale} onAnswer={() => setIsOpen(false)} /> : null}
    </>
  );
}
