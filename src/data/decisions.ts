import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/** One row of a decision. A struck row is what the decision crossed out. */
export type DecisionRow = { label: string; text: string; struck?: boolean };

export type Decision = { id: string; date: string; product: string; title: string; rows: DecisionRow[] };

export type LogCopy = {
  title: string;
  intro: string;
  entries: Decision[];
  /** The closing band: decisions that may not be published yet. */
  ims: { product: string; title: string; text: string; more: string };
};

/**
 * Newest first. Sources of Strummy's decisions, all in its repository: 12-billing-payments.md ("Decisions this doc is built
 * on") and 90-roadmap.md ("Ordering principle", "The gate did not hold") in docs/app-blueprint. The commits and test files
 * are counted on the production branch as it stood on 7 December 2026.
 */
export const LOG: Both<LogCopy> = tidy({
  pl: {
    title: "Dziennik decyzji",
    intro: "Co wybrałem, co skreśliłem i co z tego wyszło.",
    entries: [
      {
        id: "who",
        date: "23.12.2026",
        product: "Ta strona",
        title: "Strona mówi, kim jestem dziś",
        rows: [
          { label: "Skreślone", text: "Full-stack developer", struck: true },
          { label: "Wynik", text: "Product Owner, który potrafi też zbudować to, co zaplanuje." },
        ],
      },
      {
        id: "provable",
        date: "07.12.2026",
        product: "Ta strona",
        title: "Zostają tylko liczby, które umiem pokazać",
        rows: [
          { label: "Skreślone", text: "Liczby bez dowodu", struck: true },
          { label: "Wynik", text: "Strummy, wersja produkcyjna z 07.12.2026: 2147 zapisanych zmian, 541 plików z testami." },
        ],
      },
      {
        id: "infakt",
        date: "12.11.2026",
        product: "Strummy",
        title: "Rozliczenia przez inFakt, bez własnej bramki płatności",
        rows: [
          { label: "Skreślone", text: "Stripe i rachunek na koniec miesiąca", struck: true },
          { label: "Dlaczego", text: "Faktury i pieniądze zostają w inFakcie, więc Strummy nie trzyma danych kart." },
          { label: "Wynik", text: "Kod karnetów, salda i wpłat jest napisany i czeka na wydanie. Płatności online jeszcze nie ma." },
        ],
      },
      {
        id: "trust",
        date: "18.07.2026",
        product: "Strummy",
        title: "Najpierw zaufanie, potem nowe funkcje",
        rows: [
          { label: "Skreślone", text: "Nowe funkcje dla uczniów, zanim zaczną używać aplikacji", struck: true },
          { label: "Dlaczego", text: "Uczeń ma widzieć tylko to, co naprawdę działa." },
          { label: "Wynik", text: "Reguła nie wytrzymała: pięć funkcji weszło wcześniej, bo brakowało im tylko ekranu. Zapisałem to i zawęziłem regułę." },
        ],
      },
    ],
    ims: {
      product: "IMS",
      title: "Decyzje z Iliard",
      text: "System jest w trakcie wdrażania. Decyzje opublikuję po zgodzie Iliard.",
      more: "Więcej o IMS",
    },
  },
  en: {
    title: "Decision log",
    intro: "What I chose, what I crossed out and what came of it.",
    entries: [
      {
        id: "who",
        date: "23 Dec 2026",
        product: "This site",
        title: "The site says who I am today",
        rows: [
          { label: "Crossed out", text: "Full-stack developer", struck: true },
          { label: "Outcome", text: "A Product Owner who can also build what he plans." },
        ],
      },
      {
        id: "provable",
        date: "7 Dec 2026",
        product: "This site",
        title: "I kept only the numbers I can prove",
        rows: [
          { label: "Crossed out", text: "Numbers without proof", struck: true },
          { label: "Outcome", text: "Strummy, production branch on 7 Dec 2026: 2,147 commits and 541 test files." },
        ],
      },
      {
        id: "infakt",
        date: "12 Nov 2026",
        product: "Strummy",
        title: "Billing through inFakt, no payment gateway of its own",
        rows: [
          { label: "Crossed out", text: "Stripe and an invoice at the end of the month", struck: true },
          { label: "Why", text: "Invoices and money stay in inFakt, a Polish accounting service, so Strummy holds no card data." },
          { label: "Outcome", text: "The code for packages, balance and payments is written and waiting for release. There is no online payment yet." },
        ],
      },
      {
        id: "trust",
        date: "18 Jul 2026",
        product: "Strummy",
        title: "Trust first, new features later",
        rows: [
          { label: "Crossed out", text: "New features for students before they start using the app", struck: true },
          { label: "Why", text: "A student should only see what really works." },
          { label: "Outcome", text: "The rule did not hold: five features went in early because only a screen was missing. I wrote that down and narrowed the rule." },
        ],
      },
    ],
    ims: {
      product: "IMS",
      title: "Decisions at Iliard",
      text: "The system is being rolled out. I'll publish the decisions once Iliard agrees.",
      more: "More about IMS",
    },
  },
});
