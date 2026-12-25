import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/** Words of the frame around the content: menu, buttons, footer. */
export type UiCopy = {
  skip: string;
  mainNav: string;
  nav: { board: string; decisions: string; contact: string };
  /** The other language: what the switch says and what it is for. */
  switchTo: { label: string; title: string };
  cv: string;
  whatsapp: string;
  email: string;
  call: string;
  save: string;
  copy: string;
  copied: string;
  emailLabel: string;
  phoneLabel: string;
  /** From a page to the one above it. */
  back: string;
  toPortfolio: string;
  /** On the page for a wrong address. */
  lost: string;
  footer: { city: string; cookies: string };
};

export const UI: Both<UiCopy> = tidy({
  pl: {
    skip: "Przejdź do treści",
    mainNav: "Główna",
    nav: { board: "Tablica", decisions: "Decyzje", contact: "Kontakt" },
    switchTo: { label: "EN", title: "This page in English" },
    cv: "Pobierz CV (PDF)",
    whatsapp: "Napisz na WhatsApp",
    email: "Napisz e-mail",
    call: "Zadzwoń",
    save: "Zapisz kontakt",
    copy: "Kopiuj",
    copied: "Skopiowano",
    emailLabel: "E-mail",
    phoneLabel: "Telefon",
    back: "Wróć na stronę główną",
    toPortfolio: "Wróć do portfolio",
    lost: "Tej strony nie ma ani za mną, ani teraz, ani w planach.",
    footer: { city: "Warszawa", cookies: "Ustawienia cookies" },
  },
  en: {
    skip: "Skip to content",
    mainNav: "Main",
    nav: { board: "Board", decisions: "Decisions", contact: "Contact" },
    switchTo: { label: "PL", title: "Ta strona po polsku" },
    cv: "Download CV (PDF)",
    whatsapp: "Message on WhatsApp",
    email: "Send an e-mail",
    call: "Call",
    save: "Save contact",
    copy: "Copy",
    copied: "Copied",
    emailLabel: "E-mail",
    phoneLabel: "Phone",
    back: "Back to the home page",
    toPortfolio: "Back to the portfolio",
    lost: "This page isn't done, in progress or planned.",
    footer: { city: "Warsaw", cookies: "Cookie settings" },
  },
});
