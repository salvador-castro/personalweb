"use client";

import { ToggleButton } from "@/once-ui/components";
import { useAlternates, useI18n } from "@/i18n/client";
import { localeNames, locales } from "@/i18n/config";
import { localizePath } from "@/i18n/paths";

/**
 * Links to the current page in the other languages. Each page publishes its translations
 * (<PageAlternates>); a page that doesn't exist in a language links to that language's home.
 */
export function LanguageSwitcher() {
  const { locale, ui } = useI18n();
  const alternates = useAlternates();

  return (
    <nav aria-label={ui.nav.language} style={{ display: "contents" }}>
      {locales
        .filter((code) => code !== locale)
        .map((code) => (
          <ToggleButton
            key={code}
            href={alternates[code] ?? localizePath("/", code)}
            label={code.toUpperCase()}
            aria-label={localeNames[code]}
            title={localeNames[code]}
            lang={code}
          />
        ))}
    </nav>
  );
}
