import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

export type AiCopy = {
  title: string;
  lead: string;
  /** From the first code to today, in order. */
  steps: { when: string; text: string }[];
  /** Models he works with. The first group is set large. */
  models: { label: string; names: string }[];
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
    proof: "This is how Strummy is made: 2,147 commits and 541 test files as of 7 Dec 2026. This site too.",
    link: "See Strummy",
  },
});
