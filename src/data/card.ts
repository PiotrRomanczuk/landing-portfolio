import { tidy } from "@/lib/typography";
import { CONTACT } from "./contact";
import type { Both } from "./locale";

type Way = { name: string; note: string };

export type CardCopy = {
  title: string;
  description: string;
  role: string;
  /** On the site only. Paper stays for years, so the printed card names no employer: it has the address of this page there. */
  place: string;
  back: { phone: string; email: string; site: string; scan: string; save: string };
  code: string;
  /** Under the card: the ways to reach him, the button that turns it, and the way on. */
  waysLabel: string;
  ways: { whatsapp: Way; call: Way; email: Way; save: Way; turn: Way; portfolio: Way };
};

/** The business card that opens romanczuk.online. */
export const CARD: Both<CardCopy> = tidy({
  pl: {
    title: "Piotr Romańczuk, Product Owner",
    description:
      "Product Owner w Iliard, Warszawa. Napisz, zadzwoń albo zapisz kontakt. Dalej: portfolio, CV, Vector Digital, lekcje angielskiego i gitary.",
    role: "Product Owner",
    place: "Iliard, Warszawa",
    back: { phone: "Telefon i WhatsApp", email: "E-mail", site: "Strona", scan: "Zeskanuj", save: "Zapisz kontakt" },
    code: "Kod QR z adresem tej strony",
    waysLabel: "Kontakt i portfolio",
    ways: {
      whatsapp: { name: "WhatsApp", note: "napisz wiadomość" },
      call: { name: "Zadzwoń", note: CONTACT.phoneDisplay },
      email: { name: "E-mail", note: CONTACT.email },
      save: { name: "Zapisz kontakt", note: "plik .vcf" },
      turn: { name: "Odwróć", note: "z tyłu jest kod QR" },
      portfolio: { name: "Portfolio", note: "nad czym pracuję" },
    },
  },
  en: {
    title: "Piotr Romańczuk, Product Owner",
    description:
      "Product Owner at Iliard, Warsaw. Message, call or save the contact. From here on: portfolio, CV, Vector Digital, English and guitar lessons.",
    role: "Product Owner",
    place: "Iliard, Warsaw",
    back: { phone: "Phone and WhatsApp", email: "E-mail", site: "Website", scan: "Scan", save: "Save contact" },
    code: "QR code with the address of this page",
    waysLabel: "Contact and portfolio",
    ways: {
      whatsapp: { name: "WhatsApp", note: "send a message" },
      call: { name: "Call", note: CONTACT.phoneDisplay },
      email: { name: "E-mail", note: CONTACT.email },
      save: { name: "Save contact", note: ".vcf file" },
      turn: { name: "Turn over", note: "QR code on the back" },
      portfolio: { name: "Portfolio", note: "what I work on" },
    },
  },
});
