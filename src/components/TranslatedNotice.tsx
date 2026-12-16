import { Text, SmartLink } from "@/once-ui/components";
import { getResources } from "@/app/resources/i18n";
import { defaultLocale, type Locale } from "@/i18n/config";

/** Note at the end of a translated post or project, linking to the Spanish original. */
export function TranslatedNotice({ locale, originalHref }: { locale: Locale; originalHref?: string }) {
  if (locale === defaultLocale || !originalHref) return null;
  const { ui } = getResources(locale);
  return (
    <Text as="p" variant="body-default-s" onBackground="neutral-weak" marginTop="24">
      {ui.blog.translatedNotice}{" "}
      <SmartLink href={originalHref} hrefLang="es">
        {ui.blog.readOriginal}
      </SmartLink>
    </Text>
  );
}
