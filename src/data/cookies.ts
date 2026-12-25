import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export const COOKIES: Both<{ label: string; text: string; accept: string; decline: string }> = tidy({
  pl: {
    label: "Zgoda na cookies",
    text: "Czy mogę liczyć wizyty w Google Analytics? To jedyne cookies na tej stronie. Bez zgody strona działa tak samo.",
    accept: "Akceptuję",
    decline: "Odrzucam",
  },
  en: {
    label: "Cookie consent",
    text: "May I count visits with Google Analytics? Those are the only cookies here. The site works the same without them.",
    accept: "Accept",
    decline: "Decline",
  },
});
