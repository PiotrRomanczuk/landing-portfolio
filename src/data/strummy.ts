import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/** x, y, width and height on a screen of 1440 x 900 px. */
export type Spot = [number, number, number, number];

/** Every id needs a name and a caption in both languages. */
export type PartId = "students" | "lessons" | "songs" | "assignments" | "theory" | "assistant" | "lesson" | "billing";
export type PartStatus = "built" | "building" | "waiting";
/** Every screen is a picture made by `npm run pictures`. */
export const SCREEN_IDS = ["dashboard", "student", "calendar", "songs", "assignments", "fretboard"] as const;
export type ScreenId = (typeof SCREEN_IDS)[number];

export const STRUMMY_REPO_URL = "https://github.com/PiotrRomanczuk/strummy";

/**
 * A part of the product: the real screen it opens, what the felt-tip pen marks there and, when the marks are not what the
 * picture is about, the point to look at. A part that has not reached production has no screen.
 *
 * The screens come from the README of Strummy's repository (public/screenshots, taken in July 2026 with seed data).
 */
export type StrummyPart = {
  id: PartId;
  status: PartStatus;
  screen?: ScreenId;
  marks?: Spot[];
  lookAt?: [number, number];
  /** The mark and what it is about are far apart: look from a greater distance. */
  isFar?: boolean;
  /** Another view for a wide window, which has room for more of the screen. */
  wide?: { zoom: number; lookAt: [number, number] };
};

export const STRUMMY_PARTS: StrummyPart[] = [
  { id: "students", status: "built", screen: "student", marks: [[964, 691, 414, 21], [964, 713, 412, 22]], wide: { zoom: 1.22, lookAt: [893, 435] } },
  { id: "lessons", status: "built", screen: "calendar", marks: [[918, 609, 128, 60]], lookAt: [840, 490], isFar: true },
  { id: "songs", status: "built", screen: "songs", marks: [[268, 202, 358, 26], [280, 248, 108, 34]], lookAt: [495, 320] },
  { id: "assignments", status: "built", screen: "assignments", marks: [[268, 163, 232, 22]], lookAt: [495, 320] },
  { id: "theory", status: "built", screen: "fretboard", marks: [[268, 120, 386, 38]], lookAt: [660, 380], isFar: true },
  { id: "assistant", status: "built", screen: "dashboard", marks: [[16, 494, 112, 26], [16, 528, 90, 26]] },
  { id: "lesson", status: "building" },
  { id: "billing", status: "waiting" },
];

export type StrummyCopy = {
  title: string;
  about: string[];
  repo: string;
  /** Name of a part, and what its screen shows (or why there is none). */
  parts: Record<PartId, { name: string; shows: string }>;
  statuses: Record<PartStatus, string>;
  screens: Record<ScreenId, string>;
  /** Under the picture: before anything is chosen, and always. */
  whole: string;
  source: string;
};

export const STRUMMY: Both<StrummyCopy> = tidy({
  pl: {
    title: "Strummy",
    about: [
      "CRM dla nauczycieli gitary. Zaczęło się od pytania, które wracało na początku lekcji: „co robiliśmy ostatnim razem?”.",
      "Mój własny produkt: pomysł, projekt, kod i utrzymanie. Publiczna beta działa i jest darmowa. Na razie pracuje w nim jeden nauczyciel: ja.",
    ],
    repo: "Kod i dokumentacja na GitHubie",
    parts: {
      students: { name: "Uczniowie", shows: "Notatka po lekcji: gotowa odpowiedź na pytanie, od którego się zaczęło." },
      lessons: { name: "Lekcje i kalendarz", shows: "Miesiąc lekcji na jednym ekranie. Zaznaczony dzień ma trzy." },
      songs: { name: "Biblioteka utworów", shows: "Utwory można filtrować po poziomie i tonacji." },
      assignments: { name: "Zadania i ćwiczenia", shows: "Od razu widać, kto zalega i od kiedy." },
      theory: { name: "Akordy i teoria", shows: "Skala albo akord na całym gryfie." },
      assistant: { name: "Asystent AI", shows: "Asystent i czat są w menu, obok reszty narzędzi." },
      lesson: { name: "Cała lekcja w aplikacji", shows: "W budowie, więc nie ma jeszcze czego pokazać." },
      billing: { name: "Rozliczenia lekcji", shows: "Napisane i przetestowane. Ekran pokażę po wydaniu." },
    },
    statuses: { built: "zbudowane", building: "w budowie", waiting: "czekają na wydanie" },
    screens: {
      dashboard: "Pulpit nauczyciela w Strummy: plan dnia z trzema lekcjami, zaległe zadania i uczniowie, którzy potrzebują uwagi",
      student: "Profil ucznia w Strummy: minuty ćwiczeń z dwóch tygodni, ostatnie lekcje, następna lekcja i notatka nauczyciela",
      calendar: "Kalendarz w Strummy: lipiec 2026 z lekcjami w kolejnych dniach",
      songs: "Biblioteka utworów w Strummy: lista z autorem, poziomem i tonacją",
      assignments: "Zadania w Strummy: lista z terminem, uczniem i stanem, zaległe na górze",
      fretboard: "Gryf w Strummy: pentatonika a-moll zaznaczona na wszystkich strunach",
    },
    whole: "Wybierz część z listy, a zobaczysz jej ekran.",
    source: "Prawdziwe ekrany z lipca 2026, przykładowe dane.",
  },
  en: {
    title: "Strummy",
    about: [
      "A CRM for guitar teachers. It started with the question that kept opening my lessons: “What were we doing last time?”",
      "My own product: idea, design, code and operations. The public beta is live and free. So far one teacher uses it: me.",
    ],
    repo: "Code and documentation on GitHub",
    parts: {
      students: { name: "Students", shows: "A note after the lesson: a ready answer to the question it all started with." },
      lessons: { name: "Lessons and calendar", shows: "A month of lessons on one screen. The marked day has three." },
      songs: { name: "Song library", shows: "Songs can be filtered by level and key." },
      assignments: { name: "Assignments and practice", shows: "Who is behind, and since when, at a glance." },
      theory: { name: "Chords and theory", shows: "A scale or a chord across the whole fretboard." },
      assistant: { name: "AI assistant", shows: "The assistant and the chat are in the menu, next to the other tools." },
      lesson: { name: "A whole lesson in the app", shows: "In progress, so there is nothing to show yet." },
      billing: { name: "Billing for lessons", shows: "Written and tested. I'll show the screen after the release." },
    },
    statuses: { built: "built", building: "in progress", waiting: "not released yet" },
    screens: {
      dashboard: "The teacher's dashboard in Strummy: a day plan with three lessons, overdue homework and students who need attention",
      student: "A student's profile in Strummy: practice minutes from two weeks, recent lessons, the next lesson and the teacher's note",
      calendar: "The calendar in Strummy: July 2026 with lessons on its days",
      songs: "The song library in Strummy: a list with author, level and key",
      assignments: "Assignments in Strummy: a list with due date, student and status, the overdue ones first",
      fretboard: "The fretboard in Strummy: the A minor pentatonic scale marked on every string",
    },
    whole: "Choose a part from the list to see its screen.",
    source: "Real screens from July 2026, sample data.",
  },
});
