"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/data/locale";
import { attachBoard } from "./engine/attach";
import type { Words } from "./engine/cards";

type Props = { id: string; labelledBy: string; locale: Locale; today: string; words: Words; children: ReactNode };

/** Holds the board the server made and gives it its engine. React never draws the board again, so the engine may move cards. */
export function BoardStage({ id, labelledBy, locale, today, words, children }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current) return;
    return attachBoard(root.current, { locale, serverToday: today, words });
  }, [locale, today, words]);

  return (
    <section ref={root} id={id} className="tablica" aria-labelledby={labelledBy}>
      {children}
    </section>
  );
}
