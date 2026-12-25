import { FULL_NAME, GITHUB_URL } from "@/data/contact";
import type { Locale } from "@/data/locale";
import { UI } from "@/data/ui";
import { CookieSettings } from "../consent/CookieSettings";

export function SiteFooter({ locale }: { locale: Locale }) {
  const { footer } = UI[locale];
  return (
    <footer className="foot">
      <span>
        {FULL_NAME}, {footer.city}
      </span>
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
      <CookieSettings locale={locale} />
    </footer>
  );
}
