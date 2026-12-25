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
  facts: { label: string; value: string }[];
  scope: { label: string; owner: string; name: string; areas: string[] };
  chapters: { title: string; text: string[] }[];
  /** The two buttons that close the page: the decision log on the home page, and the contact. */
  log: string;
  talk: string;
};

export const IMS: Both<ImsCopy> = tidy({
  pl: {
    title: "IMS w Iliard",
    description: "IMS to wewnętrzny system firmy Iliard do zarządzania czasem pracy, fakturami i HR. Piotr Romańczuk wdraża go od podstaw jako Product Owner.",
    lead: "Wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR. Powstaje od podstaw, jest w trakcie wdrażania. Odpowiadam za cały produkt, nie za jeden moduł.",
    facts: [
      { label: "Rola", value: "Product Owner" },
      { label: "Od", value: "11.2026" },
      { label: "Etap", value: "wdrażanie" },
    ],
    scope: {
      label: "Trzy obszary IMS i jeden Product Owner",
      owner: "Jeden Product Owner",
      name: "Piotr Romańczuk, od 11.2026",
      areas: ["Czas pracy", "Faktury", "HR"],
    },
    chapters: [
      { title: "Nazwa", text: ["IMS to skrót od Iliard Management System."] },
      { title: "Wynik", text: ["Wdrożenie trwa, więc wyniku jeszcze nie ogłaszam."] },
      { title: "Dalej", text: ["Szczegóły opublikuję po zgodzie Iliard. Jak decyduję o produkcie, pokazuję na przykładzie Strummy."] },
    ],
    log: "Zobacz dziennik decyzji",
    talk: "Porozmawiajmy",
  },
  en: {
    title: "IMS at Iliard",
    description: "IMS is the internal system of the company Iliard for timesheets, invoices and HR. Piotr Romańczuk is delivering it from the ground up as its Product Owner.",
    lead: "The company's internal system for managing timesheets, invoices and HR. Built from the ground up and being rolled out. I'm responsible for the whole product, not for one module.",
    facts: [
      { label: "Role", value: "Product Owner" },
      { label: "Since", value: "Nov 2026" },
      { label: "Stage", value: "rollout" },
    ],
    scope: {
      label: "Three areas of IMS and one Product Owner",
      owner: "One Product Owner",
      name: "Piotr Romańczuk, since Nov 2026",
      areas: ["Timesheets", "Invoices", "HR"],
    },
    chapters: [
      { title: "Name", text: ["IMS stands for Iliard Management System."] },
      { title: "Outcome", text: ["The rollout is under way, so there is no outcome to announce yet."] },
      { title: "Next", text: ["I'll publish the details once Iliard agrees. How I make product decisions, I show on the example of Strummy."] },
    ],
    log: "See the decision log",
    talk: "Let's talk",
  },
});
