import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export type AiCopy = {
  title: string;
  lead: string;
  /** From the first code to today, in order. */
  steps: { when: string; text: string }[];
  /** Models he works with. The first group is set large. */
  models: { label: string; names: string }[];
  /** The server at home. Its repository is private: no addresses, names of machines or links here. */
  home: { title: string; text: string; facts: { label: string; text: string }[] };
  proof: string;
  link: string;
};

/** How he builds. The numbers of Strummy are those of the decision log (decisions.ts), counted on 7 December 2026. */
export const AI: Both<AiCopy> = tidy({
  pl: {
    title: "Buduję z AI",
    lead: "Korzystam z niego od końca 2022 roku, prawie od premiery ChatGPT. Dziś tak powstają moje własne produkty.",
    steps: [
      { when: "Na początku", text: "Pisałem kod ręcznie, w JavaScripcie i Pythonie." },
      { when: "Od końca 2022", text: "Szybko zobaczyłem, że to samo mogę zbudować promptami, i przestawiłem na nie swoją pracę." },
      { when: "Dziś", text: "Ja decyduję, co powstaje i po co. AI pisze kod, a testy sprawdzają, czy działa." },
    ],
    models: [
      { label: "Głównie", names: "Claude" },
      { label: "Próbowałem też", names: "ChatGPT, Gemini, DeepSeek" },
      { label: "Lokalnie, u siebie", names: "Gemma, Qwen" },
    ],
    home: {
      title: "Mój domowy serwer też pracuje z AI",
      text: "Trzy komputery, jedna baza, jeden ekran na dziś. AI recenzuje zmiany w kodzie, a system rano i wieczorem pyta mnie, co z nimi zrobić.",
      facts: [
        { label: "Decyzja", text: "Scalić, poprawić czy odrzucić. System scala dopiero po mojej zgodzie." },
        { label: "Bezpieczeństwo", text: "Co noc kopia baz i próba jej odtworzenia." },
        { label: "Skala", text: "261 pull requestów od czerwca 2026, stan z 29.12.2026." },
      ],
    },
    proof: "Tak powstaje Strummy: 2147 zapisanych zmian i 541 plików z testami, stan z 07.12.2026. Ta strona też.",
    link: "Zobacz Strummy",
  },
  en: {
    title: "I build with AI",
    lead: "I've used it since late 2022, almost since ChatGPT came out. Today this is how I make my own products.",
    steps: [
      { when: "At first", text: "I wrote code by hand, in JavaScript and Python." },
      { when: "Since late 2022", text: "I soon saw that I could build the same things with prompts, and moved my work over to them." },
      { when: "Today", text: "I decide what gets built and why. AI writes the code, and tests check that it works." },
    ],
    models: [
      { label: "Mainly", names: "Claude" },
      { label: "Also tried", names: "ChatGPT, Gemini, DeepSeek" },
      { label: "Locally, on my own hardware", names: "Gemma, Qwen" },
    ],
    home: {
      title: "My home server works with AI too",
      text: "Three computers, one database, one screen for today. AI reviews the code changes, and every morning and evening the system asks me what to do with them.",
      facts: [
        { label: "Decision", text: "Merge, fix or reject. The system merges only after I agree." },
        { label: "Safety", text: "Every night the databases are backed up and a restore is tested." },
        { label: "Scale", text: "261 pull requests since June 2026, as of 29 Dec 2026." },
      ],
    },
    proof: "This is how Strummy is made: 2,147 commits and 541 test files as of 7 Dec 2026. This site too.",
    link: "See Strummy",
  },
});
