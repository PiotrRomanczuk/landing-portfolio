import type { Topic } from "@/lib/card-message";
import { tidy } from "@/lib/typography";
import type { Both } from "./locale";

/** The closing section: strings, contact buttons and the message form. */
export type TalkCopy = {
  strings: string;
  title: string;
  /** Who and where, under the heading. */
  who: string;
  form: {
    open: string;
    name: string;
    optional: string;
    contact: string;
    topic: string;
    topics: Record<Topic, string>;
    message: string;
    send: string;
    sending: string;
    sent: string;
    invalid: string;
    /** The sentence ends with a link to WhatsApp. */
    failed: string;
    instead: string;
    /** Where the message goes. */
    route: string;
  };
};

export const TALK: Both<TalkCopy> = tidy({
  pl: {
    strings: "Te linie to struny. Szarpnij.",
    title: "Porozmawiajmy.",
    who: "Piotr Romańczuk, Product\u00a0Owner, Warszawa",
    form: {
      open: "Wolisz napisać tutaj?",
      name: "Imię",
      optional: "opcjonalnie",
      contact: "E-mail lub telefon",
      topic: "Temat",
      topics: {
        job: "Praca / współpraca",
        vector: "Vector Digital: audyt",
        english: "Lekcje angielskiego",
        guitar: "Lekcje gitary",
        other: "Inne",
      },
      message: "Wiadomość",
      send: "Wyślij",
      sending: "Wysyłam…",
      sent: "Dzięki, wiadomość poszła. Odezwę się na podany kontakt.",
      invalid: "Podaj e-mail lub telefon i wpisz wiadomość (min. 5 znaków).",
      failed: "Nie udało się wysłać. Spróbuj jeszcze raz albo",
      instead: "napisz na WhatsApp",
      route: "Wiadomość trafia przez Formspree na moją skrzynkę e-mail.",
    },
  },
  en: {
    strings: "These lines are strings. Pluck one.",
    title: "Let's talk.",
    who: "Piotr Romańczuk, Product\u00a0Owner, Warsaw",
    form: {
      open: "Prefer to write here?",
      name: "Name",
      optional: "optional",
      contact: "E-mail or phone",
      topic: "Topic",
      topics: {
        job: "Work / collaboration",
        vector: "Vector Digital: audit",
        english: "English lessons",
        guitar: "Guitar lessons",
        other: "Other",
      },
      message: "Message",
      send: "Send",
      sending: "Sending…",
      sent: "Thanks, your message is in. I'll get back to you by e-mail or phone.",
      invalid: "Please add your e-mail or phone and a message (min. 5 characters).",
      failed: "Couldn't send. Try again or",
      instead: "write on WhatsApp",
      route: "The message goes through Formspree to my inbox.",
    },
  },
});
