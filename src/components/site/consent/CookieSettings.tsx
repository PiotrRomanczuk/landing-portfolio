"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/data/locale";
import { UI } from "@/data/ui";
import { ConsentQuestion } from "./ConsentQuestion";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Consent can be changed as easily as it was given: the same question opens right here, in the footer. */
export function CookieSettings({ locale }: { locale: Locale }) {
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    setIsOpen(false);
    button.current?.focus();
  };

  if (!GA_ID) return null;
  return (
    <>
      <button ref={button} type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {UI[locale].footer.cookies}
      </button>
      {isOpen ? (
        <div className="again" ref={(box) => box?.scrollIntoView({ block: "nearest" })}>
          <ConsentQuestion locale={locale} role="group" onAnswer={close} />
        </div>
      ) : null}
    </>
  );
}
