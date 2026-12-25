import { tidy } from "@/lib/typography";
import type { CardId, Column } from "./board";
import type { Both } from "./locale";

export type CardText = {
  title: string;
  body: string;
  /** Next to the status mark, today: "{dates}" stands for the dates of the card (board.ts), and without a text they stand alone. */
  state?: string;
  /** The link of a large card. On a small one the title itself is the link. */
  link?: string;
};

export type BoardCopy = {
  title: string;
  hint: string;
  play: string;
  stop: string;
  /** Name of the slider for screen readers. */
  slider: string;
  today: string;
  /** Status of a card on a past day: "od 2021", "początek: 2021". */
  since: string;
  starts: string;
  reviewed: string;
  columns: Record<Column, string>;
  /** What an empty column says. */
  empty: Record<Column, string>;
  cards: Record<CardId, CardText>;
};

export const BOARD: Both<BoardCopy> = tidy({
  pl: {
    title: "Tablica",
    hint: "Przeciągnij datę. Tablica pokaże, co robiłem tamtego dnia i co naprawdę przyszło potem.",
    play: "Odtwórz od 2015",
    stop: "Zatrzymaj",
    slider: "Data na tablicy",
    today: "dziś",
    since: "od",
    starts: "początek:",
    reviewed: "Ostatni przegląd tablicy:",
    columns: { past: "Za mną", now: "Teraz", next: "Następnie", later: "Później" },
    empty: { past: "Jeszcze nic.", now: "", next: "Dalej są już tylko plany. Stoją pod datą „dziś”.", later: "" },
    cards: {
      ims: {
        title: "IMS w Iliard",
        body: "Wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR. Odpowiadam za cały produkt, nie za jeden moduł.",
        state: "{dates}, teraz w trakcie wdrażania",
        link: "Więcej o IMS",
      },
      strummy: {
        title: "Strummy",
        body: "CRM dla nauczycieli gitary. Mój własny produkt: pomysł, projekt, kod i utrzymanie.",
        state: "publiczna beta, w budowie: cała lekcja w aplikacji",
        link: "Zobacz Strummy",
      },
      vector: { title: "Vector Digital", body: "Automatyzacja procesów i AI dla małych firm.", state: "AI dla małych firm, {dates}" },
      adminexpol: { title: "Badania i dane w Adminexpol", body: "Na część etatu.", state: "część etatu, {dates}" },
      guitar: { title: "Lekcje gitary", body: "Po godzinach. Stąd wziął się pomysł na Strummy." },
      code: { title: "Programowanie", body: "Samouk: aplikacje od bazy danych po wdrożenie." },
      computers: { title: "Sprzedaż komputerów", body: "Doradztwo przy zestawach na zamówienie." },
      chef: { title: "Kucharz", body: "Polska, Irlandia, Holandia." },
      billing: {
        title: "Strummy: rozliczenia lekcji",
        body: "Kod karnetów, salda lekcji i wpłat jest napisany i przetestowany.",
        state: "czekają na wydanie",
      },
      certificates: { title: "Certyfikaty PRINCE2 i Scrum", body: "Jeszcze ich nie mam, dlatego stoją tutaj.", state: "w planie" },
      cards: {
        title: "Strummy: płatności kartą",
        body: "Wrócę do Stripe, gdy będą potrzebne karty zagraniczne, stała opłata co miesiąc albo opłaty od innych nauczycieli.",
        state: "odłożone 12.11.2026",
      },
    },
  },
  en: {
    title: "Board",
    hint: "Drag the date. The board shows what I was doing that day and what really came next.",
    play: "Play from 2015",
    stop: "Stop",
    slider: "Date on the board",
    today: "today",
    since: "since",
    starts: "start:",
    reviewed: "Board last reviewed:",
    columns: { past: "Done", now: "Now", next: "Next", later: "Later" },
    empty: { past: "Nothing yet.", now: "", next: "From here on there are only plans. They are on today's board.", later: "" },
    cards: {
      ims: {
        title: "IMS at Iliard",
        body: "The company's internal system for managing timesheets, invoices and HR. I'm responsible for the whole product, not just one module.",
        state: "{dates}, now being rolled out",
        link: "More about IMS",
      },
      strummy: {
        title: "Strummy",
        body: "A CRM for guitar teachers. My own product: idea, design, code and operations.",
        state: "public beta, in progress: running a whole lesson in the app",
        link: "See Strummy",
      },
      vector: { title: "Vector Digital", body: "Process automation and AI for small companies.", state: "AI for small companies, {dates}" },
      adminexpol: { title: "Research and data at Adminexpol", body: "Part-time.", state: "part-time, {dates}" },
      guitar: { title: "Guitar lessons", body: "After hours. This is where the idea for Strummy came from." },
      code: { title: "Programming", body: "Self-taught: apps from the database to production." },
      computers: { title: "Computer sales", body: "Advising on custom-built PCs." },
      chef: { title: "Chef", body: "Poland, Ireland, the Netherlands." },
      billing: {
        title: "Strummy: billing for lessons",
        body: "The code for lesson packages, balance and payments is written and tested.",
        state: "waiting for release",
      },
      certificates: { title: "PRINCE2 and Scrum certificates", body: "I don't hold them yet, so they are still a plan.", state: "planned" },
      cards: {
        title: "Strummy: card payments",
        body: "I'll come back to Stripe when foreign cards, automatic monthly fees or charging other teachers are needed.",
        state: "put off on 12 Nov 2026",
      },
    },
  },
});
