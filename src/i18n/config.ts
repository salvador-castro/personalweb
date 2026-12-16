// Languages of the site. Spanish is the source language: it lives at the root of the domain
// (/servicios), the others under their own prefix (/en/services, /pt/servicos).
// Internally every page lives under app/[locale]/ with the Spanish segment names; the middleware
// rewrites the public (translated) URL to the internal one.

export const locales = ["es", "en", "pt"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "es";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** <html lang> and hreflang values */
export const htmlLang: Record<Locale, string> = {
  es: "es-AR",
  en: "en",
  pt: "pt-BR",
};

/** Intl locale for dates and numbers */
export const intlLocale: Record<Locale, string> = {
  es: "es-AR",
  en: "en-US",
  pt: "pt-BR",
};

/** og:locale */
export const ogLocale: Record<Locale, string> = {
  es: "es_AR",
  en: "en_US",
  pt: "pt_BR",
};

/** Name of each language in itself, for the language switcher */
export const localeNames: Record<Locale, string> = {
  es: "Español",
  en: "English",
  pt: "Português",
};

/** Top-level sections: internal (Spanish) segment -> public segment per locale */
export const sectionSegments = {
  servicios: { es: "servicios", en: "services", pt: "servicos" },
  "sobre-mi": { es: "sobre-mi", en: "about", pt: "sobre-mim" },
  trabajos: { es: "trabajos", en: "work", pt: "trabalhos" },
  blog: { es: "blog", en: "blog", pt: "blog" },
} as const satisfies Record<string, Record<Locale, string>>;

export type Section = keyof typeof sectionSegments;

/** Service landing pages: internal slug -> public slug per locale */
export const serviceSlugs: Record<string, Record<Locale, string>> = {
  "paginas-web": { es: "paginas-web", en: "websites", pt: "sites" },
  "tiendas-online": { es: "tiendas-online", en: "online-stores", pt: "lojas-virtuais" },
  "sistemas-de-turnos": { es: "sistemas-de-turnos", en: "booking-systems", pt: "sistemas-de-agendamento" },
  "sistemas-a-medida": { es: "sistemas-a-medida", en: "custom-software", pt: "sistemas-sob-medida" },
};

/**
 * Blog tags: slug of the Spanish name -> display name per locale.
 * Posts keep the Spanish tag in their frontmatter (translations never change it); a tag missing
 * here shows its Spanish name in every language.
 */
export const tagNames: Record<string, Record<Locale, string>> = {
  ciberseguridad: { es: "Ciberseguridad", en: "Cybersecurity", pt: "Cibersegurança" },
  "inteligencia-artificial": { es: "Inteligencia Artificial", en: "Artificial Intelligence", pt: "Inteligência Artificial" },
  tecnologia: { es: "Tecnología", en: "Technology", pt: "Tecnologia" },
  sociedad: { es: "Sociedad", en: "Society", pt: "Sociedade" },
  productividad: { es: "Productividad", en: "Productivity", pt: "Produtividade" },
  movilidad: { es: "Movilidad", en: "Mobility", pt: "Mobilidade" },
  musica: { es: "Música", en: "Music", pt: "Música" },
  "semana-tech-ba": { es: "Semana Tech BA", en: "Buenos Aires Tech Week", pt: "Semana Tech BA" },
};

/** URL prefix of a locale: "" for Spanish, "/en" and "/pt" for the rest */
export function localePrefix(locale: Locale): string {
  return locale === defaultLocale ? "" : `/${locale}`;
}
