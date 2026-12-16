"use client";

// Locale context for client components. The UI texts are imported here for every locale (they
// are small) because they contain functions, which can't be passed from the server as props.
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ui as uiEs, type UI } from "@/app/resources/ui";
import { ui as uiEn } from "@/app/resources/locales/en/ui";
import { ui as uiPt } from "@/app/resources/locales/pt/ui";
import { defaultLocale, type Locale } from "./config";
import { localizePath } from "./paths";

const uiByLocale: Record<Locale, UI> = { es: uiEs, en: uiEn, pt: uiPt };

interface I18nValue {
  locale: Locale;
  /** Spanish project slug -> localized slug (blog links are resolved on the server) */
  projectSlugs: Record<string, string>;
  /** Menu labels, from the content of the locale (keys are the Spanish sections) */
  navLabels: Record<"servicios" | "sobre-mi" | "trabajos" | "blog", string>;
}

const I18nContext = createContext<I18nValue>({
  locale: defaultLocale,
  projectSlugs: {},
  navLabels: { servicios: "", "sobre-mi": "", trabajos: "", blog: "" },
});

export function I18nProvider({ value, children }: { value: I18nValue; children: ReactNode }) {
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const { locale, projectSlugs, navLabels } = useContext(I18nContext);
  const localize = useCallback(
    (href: string) =>
      localizePath(href, locale, (collection, slug) => (collection === "trabajos" ? projectSlugs[slug] : undefined)),
    [locale, projectSlugs],
  );
  return { locale, ui: uiByLocale[locale], localize, navLabels };
}

// ── Alternate URLs of the current page, for the language switcher ──
// Each page renders <PageAlternates> with its URL in every language; the header reads them here.

type Alternates = Partial<Record<Locale, string>>;

let currentAlternates: Alternates = {};
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const emptyAlternates: Alternates = {};

export function useAlternates(): Alternates {
  return useSyncExternalStore(
    subscribe,
    () => currentAlternates,
    () => emptyAlternates,
  );
}

export function PageAlternates({ alternates }: { alternates: Alternates }) {
  const key = JSON.stringify(alternates);
  useEffect(() => {
    currentAlternates = JSON.parse(key);
    listeners.forEach((listener) => listener());
  }, [key]);
  return null;
}
