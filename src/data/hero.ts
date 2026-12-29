import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export type HeroCopy = { role: string; lead: string; more: string; portrait: string; title: string; description: string };

export const HERO: Both<HeroCopy> = tidy({
  pl: {
    role: "Product Owner",
    lead: "Ustalam, co warto zbudować, i buduję to z AI: od pomysłu po działający produkt.",
    more: "Po godzinach rozwijam Strummy, własny produkt dla nauczycieli gitary.",
    portrait: "Rysowany portret Piotra: ogolona głowa, broda, okulary, koszula w czerwoną kratę",
    title: "Portfolio",
    description:
      "Product Owner, Warszawa. Ustalam, co warto zbudować, i buduję to z AI. Zobacz, co robię teraz, co będzie dalej i co odłożyłem.",
  },
  en: {
    role: "Product Owner",
    lead: "I work out what is worth building, and I build it with AI: from an idea to a working product.",
    more: "After hours I develop Strummy, my own product for guitar teachers.",
    portrait: "Drawn portrait of Piotr: shaved head, beard, glasses, red plaid shirt",
    title: "Portfolio",
    description:
      "Product Owner, Warsaw. I work out what is worth building, and I build it with AI. See what I'm doing now, what comes next and what I put off.",
  },
});
