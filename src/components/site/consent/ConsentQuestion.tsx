"use client";

import { COOKIES } from "@/data/cookies";
import type { Locale } from "@/data/locale";
import { setConsent } from "@/lib/consent";
import "../styles/cookies.css";

/** The question and its two answers, equal in size and look. */
export function ConsentQuestion({ locale, onAnswer }: { locale: Locale; onAnswer?: () => void }) {
  const t = COOKIES[locale];
  const answer = (value: "granted" | "denied") => () => {
    setConsent(value);
    onAnswer?.();
  };
  return (
    <div className="cookies" role="region" aria-label={t.label}>
      <p>{t.text}</p>
      <div className="choice">
        <button className="btn" type="button" onClick={answer("granted")}>
          {t.accept}
        </button>
        <button className="btn" type="button" onClick={answer("denied")}>
          {t.decline}
        </button>
      </div>
    </div>
  );
}
