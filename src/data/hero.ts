import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export type HeroCopy = { role: string; lead: string; more: string; portrait: string; title: string; description: string };

export const HERO: Both<HeroCopy> = tidy({
  pl: {
    role: "Product Owner",
    lead: "Ustalam, co warto zbudować. Potrafię to też zbudować i utrzymać.",
    more: "Po godzinach rozwijam Strummy, własny produkt dla nauczycieli gitary.",
    portrait: "Rysowany portret Piotra: ogolona głowa, broda, okulary, koszula w czerwoną kratę",
    title: "Portfolio",
    description:
      "Product Owner, Warszawa. Ustalam, co warto zbudować, a potem potrafię to zbudować i utrzymać. Zobacz, co robię teraz, co będzie dalej i co odłożyłem.",
  },
  en: {
    role: "Product Owner",
    lead: "I work out what is worth building. I can also build it and keep it running.",
    more: "After hours I develop Strummy, my own product for guitar teachers.",
    portrait: "Drawn portrait of Piotr: shaved head, beard, glasses, red plaid shirt",
    title: "Portfolio",
    description:
      "Product Owner, Warsaw. I work out what is worth building, and I can also build it and keep it running. See what I'm doing now, what comes next and what I put off.",
  },
});
