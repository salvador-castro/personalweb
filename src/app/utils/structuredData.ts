import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import type { FaqItem } from "@/app/resources/services";
import { absoluteUrl } from "@/app/utils/url";
import { defaultLocale, htmlLang, locales, type Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/paths";

// Stable @id anchors so every page can reference the same entities (shared by every language)
export const schemaIds = {
  person: `${baseURL}/#person`,
  business: `${baseURL}/#business`,
  website: `${baseURL}/#website`,
};

const { person } = getResources(defaultLocale);

const profiles = [person.github, person.linkedin, person.x, person.youtube].filter(Boolean);

const telephone = `+${person.whatsapp}`;

export const areaServed = [
  { "@type": "City", name: "Ciudad Autónoma de Buenos Aires" },
  { "@type": "AdministrativeArea", name: "Área Metropolitana de Buenos Aires (AMBA)" },
  { "@type": "Country", name: "Argentina" },
  { "@type": "Country", name: "Uruguay" },
];

const address = {
  "@type": "PostalAddress",
  addressLocality: "Buenos Aires",
  addressRegion: "Ciudad Autónoma de Buenos Aires",
  addressCountry: "AR",
};

type PriceItem = ReturnType<typeof getResources>["pricing"]["items"][number];

/** Offer for a price item, linking to the page of its service. */
export function priceOffer(item: PriceItem, serviceUrl: string, locale: Locale = defaultLocale) {
  const { pricing } = getResources(locale);
  return {
    "@type": "Offer",
    name: item.label,
    url: serviceUrl,
    priceCurrency: pricing.currency,
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: item.from,
      priceCurrency: pricing.currency,
      validFrom: pricing.updatedAt,
    },
    itemOffered: {
      "@type": "Service",
      name: item.label,
      url: serviceUrl,
      areaServed,
      provider: { "@id": schemaIds.business },
    },
  };
}

const knowsAbout: Record<Locale, string[]> = {
  es: ["Desarrollo web", "Diseño de páginas web", "Tiendas online", "Sistemas de turnos", "Next.js", "React", "SEO"],
  en: ["Web development", "Website design", "Online stores", "Booking systems", "Next.js", "React", "SEO"],
  pt: ["Desenvolvimento web", "Criação de sites", "Lojas virtuais", "Sistemas de agendamento", "Next.js", "React", "SEO"],
};

const catalogName: Record<Locale, string> = {
  es: "Servicios de desarrollo web",
  en: "Web development services",
  pt: "Serviços de desenvolvimento web",
};

/** Site-wide entities: who I am, the business and the website. Rendered once in the root layout. */
export function siteGraph(locale: Locale = defaultLocale) {
  const { person, home, servicios, pricing, formatPrice, minPrice, servicePath, ui } = getResources(locale);
  const lowestPrice = formatPrice(minPrice());
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": schemaIds.person,
        name: person.name,
        givenName: person.firstName,
        familyName: person.lastName,
        jobTitle: person.role,
        description: home.description,
        url: absoluteUrl(localizePath("/sobre-mi", locale)),
        image: absoluteUrl(person.avatar),
        email: `mailto:${person.email}`,
        telephone,
        address,
        knowsLanguage: ["es", "en"],
        knowsAbout: knowsAbout[locale],
        alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Tecnológica Nacional (FRBA)" },
        worksFor: { "@id": schemaIds.business },
        sameAs: profiles,
      },
      {
        "@type": "ProfessionalService",
        "@id": schemaIds.business,
        name: `${person.name} – ${catalogName[locale]}`,
        description: servicios.description,
        url: absoluteUrl(localizePath("/", locale)),
        image: absoluteUrl("/images/avatar-og.jpg"),
        email: person.email,
        telephone,
        address,
        areaServed,
        // "Desde $150.000 ARS"; the English and Portuguese prices already carry the currency
        priceRange: `${ui.common.fromUpper} ${lowestPrice}${lowestPrice.includes(pricing.currency) ? "" : ` ${pricing.currency}`}`,
        currenciesAccepted: `${pricing.currency}, ${pricing.foreignCurrency}`,
        founder: { "@id": schemaIds.person },
        sameAs: profiles,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: catalogName[locale],
          itemListElement: pricing.items.map((item) =>
            priceOffer(item, absoluteUrl(localizePath(servicePath(item.service), locale)), locale),
          ),
        },
      },
      {
        "@type": "WebSite",
        "@id": schemaIds.website,
        name: person.name,
        alternateName: "salvacastro.com.ar",
        url: baseURL,
        inLanguage: locales.map((code) => htmlLang[code]),
        publisher: { "@id": schemaIds.person },
      },
    ],
  };
}

/** FAQPage node for a page's @graph (no @context), tied to the page by @id. */
export function faqNode(items: FaqItem[], pageUrl: string, locale: Locale = defaultLocale) {
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    url: pageUrl,
    inLanguage: htmlLang[locale],
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": pageUrl },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function faqPage(items: FaqItem[], pageUrl: string, locale: Locale = defaultLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    url: pageUrl,
    inLanguage: htmlLang[locale],
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
