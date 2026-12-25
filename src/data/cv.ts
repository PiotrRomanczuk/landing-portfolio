import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/** One entry of the CV. `link` is shown after the text. */
export type CvEntry = { when: string; title: string; text?: string; link?: { label: string; href: string } };

export type CvCopy = {
  title: string;
  description: string;
  role: string;
  summary: string;
  /** Sentence above the sheet and the name of the other language's version. */
  note: string;
  other: string;
  now: { title: string; entries: CvEntry[] };
  path: { title: string; entries: CvEntry[] };
  skills: { title: string; text: string };
  /** One fact in each line. */
  learning: { title: string; lines: string[] };
};

const STRUMMY_LINK = { label: "strummy.online", href: "https://strummy.online" };

/** The CV as one A4 sheet. The PDFs are printed from the pages /cv and /en/cv: after a change here run `npm run cv`. */
export const CV: Both<CvCopy> = tidy({
  pl: {
    title: "CV: Piotr Romańczuk, Product Owner",
    description: "CV Piotra Romańczuka na jednej stronie A4: Product Owner w Iliard, twórca Strummy, z zapleczem programisty.",
    role: "Product Owner",
    summary:
      "Ustalam, co warto zbudować. Potrafię to też zbudować i utrzymać. Wdrażam od podstaw wewnętrzny system firmy Iliard, a po godzinach rozwijam własny produkt dla nauczycieli gitary.",
    note: "Jedna strona A4. PDF ma tę samą treść.",
    other: "English version (PDF)",
    now: {
      title: "Doświadczenie",
      entries: [
        {
          when: "11.2026–obecnie",
          title: "Product Owner, Iliard",
          text: "Wdrażam od podstaw IMS (Iliard Management System): wewnętrzny system firmy do zarządzania czasem pracy, fakturami i HR. Odpowiadam za cały produkt, nie za jeden moduł.",
        },
        {
          when: "10.2025–obecnie",
          title: "Strummy, własny produkt",
          text: "CRM dla nauczycieli gitary: pomysł, projekt, kod i utrzymanie. Działa jako darmowa publiczna beta, prowadzę w nim własnych uczniów. Zbudowane: uczniowie, lekcje i kalendarz, biblioteka utworów, zadania i ćwiczenia, akordy i teoria, asystent AI. W budowie: cała lekcja w aplikacji. Czekają na wydanie: rozliczenia lekcji, przez inFakt zamiast Stripe (decyzja z 11.2026).",
          link: STRUMMY_LINK,
        },
      ],
    },
    path: {
      title: "Pozostałe",
      entries: [
        { when: "01.2026–obecnie", title: "Koordynator badań i danych, Adminexpol", text: "Na część etatu: badania rynku i dystrybucja treści." },
        { when: "2022–obecnie", title: "Nauczyciel gitary", text: "Po godzinach. Uczę też angielskiego." },
        { when: "2021–obecnie", title: "Programista, samouk", text: "Aplikacje internetowe od bazy danych po wdrożenie, między innymi Strummy, Stories Automation (relacje na Instagramie) i inborr.pl (najem apartamentu)." },
        { when: "2020–2022", title: "Sprzedawca komputerów", text: "Doradztwo techniczne przy zestawach na zamówienie." },
        { when: "2015–2020", title: "Kucharz", text: "Polska, Irlandia, Holandia." },
      ],
    },
    skills: { title: "Umiejętności techniczne", text: "TypeScript, React, Next.js, Node.js, PostgreSQL, Supabase, Docker, GitHub Actions, Playwright, C#/.NET, Python, Linux." },
    learning: {
      title: "Wykształcenie i języki",
      lines: ["IU University of Applied Sciences, tworzenie oprogramowania, w trakcie.", "Certyfikaty PRINCE2 i Scrum: w planie.", "Polski ojczysty, angielski C1 (IELTS)."],
    },
  },
  en: {
    title: "CV: Piotr Romańczuk, Product Owner",
    description: "Piotr Romańczuk's CV on one A4 page: Product Owner at Iliard, maker of Strummy, with an engineering background.",
    role: "Product Owner",
    summary:
      "I work out what is worth building. I can also build it and keep it running. I'm delivering Iliard's internal system from the ground up, and after hours I develop my own product for guitar teachers.",
    note: "One A4 page. The PDF has the same content.",
    other: "Wersja polska (PDF)",
    now: {
      title: "Experience",
      entries: [
        {
          when: "Nov 2026–present",
          title: "Product Owner, Iliard",
          text: "Delivering IMS (Iliard Management System) from the ground up: the company's internal system for managing timesheets, invoices and HR. Responsible for the whole product, not just one module.",
        },
        {
          when: "Oct 2025–present",
          title: "Strummy, my own product",
          text: "A CRM for guitar teachers: idea, design, code and operations. Live as a free public beta; I use it with my own students. Built: students, lessons and calendar, song library, assignments and practice, chords and theory, AI assistant. In progress: running a whole lesson in the app. Not released yet: billing for lessons, through inFakt, a Polish accounting service, instead of Stripe (decided in Nov 2026).",
          link: STRUMMY_LINK,
        },
      ],
    },
    path: {
      title: "Other roles",
      entries: [
        { when: "Jan 2026–present", title: "Data & Research Coordinator, Adminexpol", text: "Part-time: market research and content distribution." },
        { when: "2022–present", title: "Guitar teacher", text: "After hours. I also teach English." },
        { when: "2021–present", title: "Software engineer, self-taught", text: "Web apps from the database to production, among them Strummy, Stories Automation (Instagram stories) and inborr.pl (an apartment rental site)." },
        { when: "2020–2022", title: "PC sales specialist", text: "Technical advice on custom-built PCs." },
        { when: "2015–2020", title: "Chef", text: "Poland, Ireland, the Netherlands." },
      ],
    },
    skills: { title: "Technical skills", text: "TypeScript, React, Next.js, Node.js, PostgreSQL, Supabase, Docker, GitHub Actions, Playwright, C#/.NET, Python, Linux." },
    learning: {
      title: "Education and languages",
      lines: ["IU University of Applied Sciences, Software Development, in progress.", "PRINCE2 and Scrum certificates: planned.", "Polish native, English C1 (IELTS)."],
    },
  },
});
