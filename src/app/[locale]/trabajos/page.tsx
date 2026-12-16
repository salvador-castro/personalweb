import { Column, Heading, Text } from "@/once-ui/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { ogImageUrl } from "@/app/utils/url";
import { Meta, Schema } from "@/once-ui/modules";
import { Projects } from "@/components/trabajos/Projects";
import { PageAlternates } from "@/i18n/client";
import { getEntries, localizeHref, pageAlternates } from "@/i18n/content";
import { resolveLocale, type LocaleParams } from "@/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { trabajos } = getResources(locale);
  const alternates = pageAlternates(trabajos.path);
  return Meta.generate({
    title: trabajos.title,
    description: trabajos.description,
    baseURL: baseURL,
    image: ogImageUrl(trabajos.title),
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

export default async function Trabajos({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params);
  const { sobremi, person, trabajos } = getResources(locale);
  const alternates = pageAlternates(trabajos.path);

  return (
    <Column maxWidth="m">
      <PageAlternates alternates={alternates} />
      <Schema
        as="collectionPage"
        locale={locale}
        baseURL={baseURL}
        path={alternates[locale]}
        title={trabajos.title}
        description={trabajos.description}
        image={ogImageUrl(trabajos.title)}
        author={{
          name: person.name,
          url: `${baseURL}${localizeHref(sobremi.path, locale)}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column paddingX="l" gap="12" marginBottom="40">
        <Heading variant="display-strong-m" wrap="balance">
          {trabajos.headline}
        </Heading>
        <Text variant="body-default-l" onBackground="neutral-weak" wrap="balance">
          {trabajos.description}
        </Text>
      </Column>
      <Projects projects={getEntries("trabajos", locale)} locale={locale} />
    </Column>
  );
}
