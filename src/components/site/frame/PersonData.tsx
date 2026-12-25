import { CONTACT, FULL_NAME, GITHUB_URL, mailHref } from "@/data/contact";
import { SITE_URL } from "@/lib/site";

/** The same facts for search engines (schema.org). */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: FULL_NAME,
  // The spelling without the accent, as typed into a search box.
  alternateName: "Piotr Romanczuk",
  jobTitle: "Product Owner",
  worksFor: { "@type": "Organization", name: "Iliard" },
  url: SITE_URL,
  email: mailHref,
  address: { "@type": "PostalAddress", addressLocality: CONTACT.city.en, addressCountry: "PL" },
  sameAs: [GITHUB_URL],
};

export function PersonData() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />;
}
