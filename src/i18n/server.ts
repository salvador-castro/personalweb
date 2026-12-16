// Helpers for pages under app/[locale]/
import { notFound } from "next/navigation";
import { isLocale, locales, type Locale } from "./config";

export type LocaleParams = Promise<{ locale: string }>;

/** Locale from the route params; unknown values are a 404 */
export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export function localeStaticParams() {
  return locales.map((locale) => ({ locale }));
}
