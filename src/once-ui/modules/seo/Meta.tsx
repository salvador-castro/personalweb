import { Metadata as NextMetadata } from "next";
import { joinUrl, ogImagePath } from "@/app/utils/url";
import { defaultLocale, htmlLang, localePrefix, locales, ogLocale, type Locale } from "@/i18n/config";

export interface MetaProps {
  title: string;
  description: string;
  baseURL: string;
  path?: string;
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  author?: {
    name: string;
    url?: string;
  };
  /** Language of the page (og:locale) */
  locale?: Locale;
  /** Public path of this same page in every language where it exists (hreflang) */
  languages?: Partial<Record<Locale, string>>;
}

export function generateMetadata({
  title,
  description,
  baseURL,
  path = "",
  type = "website",
  image,
  publishedTime,
  modifiedTime,
  author,
  locale = defaultLocale,
  languages,
}: MetaProps): NextMetadata {
  // joinUrl keeps absolute images as-is, so callers may pass either a path or a full URL
  const ogImage = joinUrl(baseURL, image || ogImagePath(title));

  const url = joinUrl(baseURL, path);

  // hreflang: only when the page exists in more than one language; x-default is the Spanish original
  const available = locales.filter((code) => languages?.[code]);
  const hreflang =
    languages && available.length > 1
      ? {
          ...Object.fromEntries(available.map((code) => [htmlLang[code], joinUrl(baseURL, languages[code]!)])),
          ...(languages[defaultLocale] && { "x-default": joinUrl(baseURL, languages[defaultLocale]!) }),
        }
      : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(hreflang && { languages: hreflang }),
      // Here and not in the layout: a page's `alternates` replaces the layout's entirely
      types: { "application/rss+xml": joinUrl(baseURL, `${localePrefix(locale)}/rss.xml`) },
    },
    openGraph: {
      title,
      description,
      type,
      locale: ogLocale[locale],
      ...(available.length > 1 && {
        alternateLocale: available.filter((code) => code !== locale).map((code) => ogLocale[code]),
      }),
      ...(publishedTime && type === "article" ? { publishedTime } : {}),
      ...(modifiedTime && type === "article" ? { modifiedTime } : {}),
      url,
      images: [
        {
          url: ogImage,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    ...(author ? { authors: [{ name: author.name, url: author.url }] } : {}),
  };
}

export const Meta = {
  generate: generateMetadata,
};

export default Meta;
