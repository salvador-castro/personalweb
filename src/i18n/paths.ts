// URL helpers shared by server and client code (no fs here).
// "Internal" paths are the Spanish ones used across the codebase and inside the content
// (/servicios/paginas-web, /blog/<spanish-slug>); "public" paths are what each locale shows.
import { tagSlug } from "@/app/utils/tags";
import {
  defaultLocale,
  isLocale,
  localePrefix,
  sectionSegments,
  serviceSlugs,
  tagNames,
  type Locale,
  type Section,
} from "./config";

export type Collection = "blog" | "trabajos";

/** Localized slug of a post or project, or undefined when it has no translation */
export type SlugLookup = (collection: Collection, sourceSlug: string, locale: Locale) => string | undefined;

const isSection = (segment: string): segment is Section => segment in sectionSegments;

/** Display name of a blog tag in a locale (tags are stored in Spanish) */
export function tagName(spanishName: string, locale: Locale): string {
  return tagNames[tagSlug(spanishName)]?.[locale] ?? spanishName;
}

/** Public slug of a tag in a locale, from its Spanish name */
export function localizedTagSlug(spanishName: string, locale: Locale): string {
  return tagSlug(tagName(spanishName, locale));
}

/** Public slug of a service landing page */
export function localizedServiceSlug(internalSlug: string, locale: Locale): string {
  return serviceSlugs[internalSlug]?.[locale] ?? internalSlug;
}

/** Internal slug of a service from its public slug in a locale */
export function internalServiceSlug(publicSlug: string, locale: Locale): string | undefined {
  return Object.keys(serviceSlugs).find((slug) => serviceSlugs[slug][locale] === publicSlug);
}

function splitSuffix(href: string): [string, string] {
  const index = href.search(/[?#]/);
  return index === -1 ? [href, ""] : [href.slice(0, index), href.slice(index)];
}

/**
 * Public path of an internal (Spanish) path in a locale:
 * localizePath("/servicios/paginas-web", "en") -> "/en/services/websites".
 * Posts and projects without a translation keep their Spanish URL, so links never break.
 * Absolute URLs, anchors and non-site paths are returned unchanged.
 */
export function localizePath(href: string, locale: Locale, lookup?: SlugLookup): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [pathname, suffix] = splitSuffix(href);
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return (localePrefix(locale) || "/") + suffix;
  if (!isSection(segments[0])) return href;

  const section = segments[0];
  const rest = segments.slice(1);

  if (rest.length > 0) {
    if (section === "servicios") {
      rest[0] = localizedServiceSlug(rest[0], locale);
    } else if (section === "blog" && rest[0] === "tag" && rest[1]) {
      const name = Object.values(tagNames).find((names) => tagSlug(names.es) === rest[1])?.es;
      if (name) rest[1] = localizedTagSlug(name, locale);
    } else if ((section === "blog" && rest[0] !== "page" && rest[0] !== "tag") || section === "trabajos") {
      if (locale !== defaultLocale) {
        const localized = lookup?.(section, rest[0], locale);
        // No translation: point to the Spanish original instead of a 404
        if (!localized) return href;
        rest[0] = localized;
      }
    }
  }

  return `${localePrefix(locale)}/${[sectionSegments[section][locale], ...rest].join("/")}${suffix}`;
}

/**
 * Locale and internal path of a public URL, used by the middleware:
 * "/en/services/websites" -> { locale: "en", internal: "/en/servicios/websites" }.
 * Only the section segment is translated back; slugs stay public (the pages resolve them).
 * `canonical` is set when the URL uses a segment that belongs to another locale
 * (e.g. /en/servicios) and should redirect.
 */
export function resolvePublicPath(pathname: string): {
  locale: Locale;
  internal: string;
  canonical?: string;
} {
  const segments = pathname.split("/").filter(Boolean);
  let locale: Locale = defaultLocale;
  if (segments.length > 0 && isLocale(segments[0]) && segments[0] !== defaultLocale) {
    locale = segments.shift() as Locale;
  }

  let canonical: string | undefined;
  if (segments.length > 0) {
    const section = (Object.keys(sectionSegments) as Section[]).find(
      (key) => sectionSegments[key][locale] === segments[0],
    );
    if (section) {
      segments[0] = section;
    } else {
      const foreign = (Object.keys(sectionSegments) as Section[]).find((key) =>
        Object.values(sectionSegments[key]).includes(segments[0] as never),
      );
      if (foreign) {
        const publicSegments = [sectionSegments[foreign][locale], ...segments.slice(1)];
        canonical = `${localePrefix(locale)}/${publicSegments.join("/")}`;
        segments[0] = foreign;
      }
    }
  }

  return { locale, internal: `/${[locale, ...segments].join("/")}`, canonical };
}
