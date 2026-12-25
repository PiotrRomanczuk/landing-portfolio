import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/**
 * The IMS page shows what is known and agreed with Iliard, and nothing else. A chapter with no text is not on the page:
 * when a fact may be published, add its chapter here.
 */
export type ImsCopy = {
  title: string;
  description: string;
  lead: string;
  /** One bar over three areas: the whole product has one owner. */
  scope: { label: string; owner: string; who: string; whole: string; areas: string[] };
  chapters: { title: string; text: string[] }[];
  /** The two buttons that close the page: the decision log of the portfolio, and its contact. */
  log: string;
  talk: string;
};

export const IMS: Both<ImsCopy> = tidy({
  pl: {
    title: "IMS w Iliard",
    description: "IMS to wewnętrzny system firmy Iliard do zarządzania czasem pracy, fakturami i HR. Piotr Romańczuk wdraża go od podstaw jako Product Owner.",
    lead: "Iliard Management System: wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR. Wdrażam go od podstaw.",
    scope: {
      label: "Trzy obszary IMS i jeden Product Owner",
      owner: "Jeden Product Owner",
      who: "Piotr Romańczuk, od 11.2026",
      whole: "Cały produkt, nie jeden moduł",
      areas: ["Czas pracy", "Faktury", "HR"],
    },
    chapters: [
      {
        title: "Co dalej",
        text: [
          "Wdrożenie trwa, więc wyniku jeszcze nie ogłaszam. Szczegóły opublikuję po zgodzie Iliard.",
          "Jak decyduję o produkcie, pokazuję na przykładzie Strummy.",
        ],
      },
    ],
    log: "Zobacz dziennik decyzji",
    talk: "Porozmawiajmy",
  },
  en: {
    title: "IMS at Iliard",
    description: "IMS is Iliard's internal system for timesheets, invoices and HR. Piotr Romańczuk is delivering it from the ground up as its Product Owner.",
    lead: "Iliard Management System: the company's internal system for managing timesheets, invoices and HR. I'm delivering it from the ground up.",
    scope: {
      label: "Three areas of IMS and one Product Owner",
      owner: "One Product Owner",
      who: "Piotr Romańczuk, since Nov 2026",
      whole: "The whole product, not one module",
      areas: ["Timesheets", "Invoices", "HR"],
    },
    chapters: [
      {
        title: "What's next",
        text: [
          "The rollout is under way, so there is no outcome to announce yet. I'll publish the details once Iliard agrees.",
          "To see how I make product decisions, look at Strummy.",
        ],
      },
    ],
    log: "See the decision log",
    talk: "Let's talk",
  },
});
