"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { STRUMMY_PARTS, type ScreenId, type StrummyPart } from "@/data/strummy";
import { wantsStill } from "@/lib/motion/still";

/** A part without a screen of its own is shown as the dashboard on which it is missing. */
export const screenOf = (part: StrummyPart | null): ScreenId => part?.screen ?? "dashboard";

/**
 * Which part is chosen and which screen lies on top. The list answers at once; the screen follows when its picture has
 * loaded. Met for the first time, the first part opens by itself to show what the list does.
 */
export function useTour(figure: RefObject<HTMLElement | null>) {
  const [chosen, setChosen] = useState<StrummyPart | null>(null);
  const [shown, setShown] = useState<{ part: StrummyPart | null; under: ScreenId | null }>({ part: null, under: null });
  /** The other screens come into the page only when the section is near. */
  const [isNear, setIsNear] = useState(false);
  const wanted = useRef<StrummyPart | null>(null);

  async function pick(part: StrummyPart) {
    if (wanted.current === part) return;
    wanted.current = part;
    setChosen(part);
    const picture = figure.current?.querySelector<HTMLImageElement>(`[data-screen="${screenOf(part)}"] img`);
    if (picture && !picture.complete) {
      picture.loading = "eager";
      await picture.decode().catch(() => undefined);
    }
    if (wanted.current !== part) return;
    setShown((last) => {
      const before = screenOf(last.part);
      return { part, under: before === screenOf(part) ? last.under : before };
    });
  }

  /** Somebody is reaching for the list: the screens still waiting are fetched, so that each opens without a pause. */
  function fetchAll() {
    figure.current?.querySelectorAll("img").forEach((picture) => (picture.loading = "eager"));
  }

  const introduce = useEffectEvent(() => {
    if (wanted.current === null) pick(STRUMMY_PARTS[0]);
  });

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    let timer = 0;
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsNear(true), { rootMargin: "300px" });
    const met = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        met.disconnect();
        if (!wantsStill()) timer = window.setTimeout(() => introduce(), 600);
      },
      { threshold: 0.55 },
    );
    near.observe(element);
    met.observe(element);
    return () => {
      near.disconnect();
      met.disconnect();
      clearTimeout(timer);
    };
  }, [figure]);

  return { chosen, shown, isNear, pick, fetchAll };
}
