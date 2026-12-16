// Site copy per locale. The Spanish modules next to this file are the source; the English and
// Portuguese ones in ./locales/<locale>/ are generated from them by `npm run translate`.
import type { Locale } from "@/i18n/config";

import * as esContent from "./content";
import * as esServices from "./services";
import * as esPricing from "./pricing";
import * as esTags from "./tags";
import { ui as esUi } from "./ui";

import * as enContent from "./locales/en/content";
import * as enServices from "./locales/en/services";
import * as enPricing from "./locales/en/pricing";
import * as enTags from "./locales/en/tags";
import { ui as enUi } from "./locales/en/ui";

import * as ptContent from "./locales/pt/content";
import * as ptServices from "./locales/pt/services";
import * as ptPricing from "./locales/pt/pricing";
import * as ptTags from "./locales/pt/tags";
import { ui as ptUi } from "./locales/pt/ui";

const es = { ...esContent, ...esServices, ...esPricing, ...esTags, ui: esUi };

export type Resources = typeof es;

const resources: Record<Locale, Resources> = {
  es,
  en: { ...enContent, ...enServices, ...enPricing, ...enTags, ui: enUi },
  pt: { ...ptContent, ...ptServices, ...ptPricing, ...ptTags, ui: ptUi },
};

export function getResources(locale: Locale): Resources {
  return resources[locale];
}
