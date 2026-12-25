import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export type HeroCopy = { role: string; lead: string; more: string; portrait: string; title: string; description: string };

export const HERO: Both<HeroCopy> = tidy({
  pl: {
    role: "Product Owner w Iliard",
    lead: "Wdrażam od podstaw IMS: wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR.",
    more: "Ustalam, co warto zbudować. Potrafię to też zbudować i utrzymać.",
    portrait: "Rysowany portret Piotra: ogolona głowa, broda, okulary, koszula w czerwoną kratę",
    title: "Piotr Romańczuk, Product Owner",
    description:
      "Product Owner w Iliard, Warszawa. Wdrażam od podstaw IMS, wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR. Zobacz, co robię teraz, co będzie następne i co odłożyłem.",
  },
  en: {
    role: "Product Owner at Iliard",
    lead: "I'm delivering IMS from the ground up: the company's internal system for managing timesheets, invoices and HR.",
    more: "I work out what is worth building. I can also build it and keep it running.",
    portrait: "Drawn portrait of Piotr: shaved head, beard, glasses, red plaid shirt",
    title: "Piotr Romańczuk, Product Owner",
    description:
      "Product Owner at Iliard, Warsaw. I'm delivering IMS from the ground up: the company's internal system for timesheets, invoices and HR. See what I'm doing now, what comes next and what I put off.",
  },
});
