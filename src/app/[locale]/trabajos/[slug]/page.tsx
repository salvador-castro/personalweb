import { notFound } from "next/navigation";
import { CustomMDX } from "@/components/mdx";
import { metaTitle, postLastModified, schemaHeadline } from "@/app/utils/utils";
import { AvatarGroup, Button, Card, Column, Flex, Heading, Row, SmartImage, SmartLink, Tag, Text } from "@/once-ui/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { absoluteUrl, ogImageUrl } from "@/app/utils/url";
import { schemaIds } from "@/app/utils/structuredData";
import { locales, type Locale } from "@/i18n/config";
import { PageAlternates } from "@/i18n/client";
import { entryAlternates, findEntry, getEntries, localizeHref } from "@/i18n/content";
import { TranslatedNotice } from "@/components/TranslatedNotice";
import { formatDate } from "@/app/utils/formatDate";
import ScrollToHash from "@/components/ScrollToHash";
import { Metadata } from "next";
import { Meta, Schema } from "@/once-ui/modules";

// Unknown slugs must return a real 404 instead of a streamed 200
export const dynamicParams = false;

type Params = Promise<{ locale: string; slug: string }>;

export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  return locales.flatMap((locale) =>
    getEntries("trabajos", locale).map((post) => ({ locale, slug: post.slug })),
  );
}

async function resolveProject(params: Params) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const post = findEntry("trabajos", locale, decodeURIComponent(slug));
  if (!post) notFound();
  return { locale, post, alternates: entryAlternates("trabajos", post.sourceSlug) };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, post, alternates } = await resolveProject(params);

  return Meta.generate({
    title: metaTitle(post.metadata),
    description: post.metadata.summary,
    baseURL: baseURL,
    image: projectImageUrl(post.metadata),
    path: alternates[locale],
    locale,
    languages: alternates,
  });
}

/** Cover screenshot of the project (same image for og:image and JSON-LD), or the generated OG image. */
function projectImageUrl(metadata: { image?: string; images: string[]; title: string }) {
  const cover = metadata.image || metadata.images[0];
  return cover ? absoluteUrl(cover) : ogImageUrl(metadata.title);
}

export default async function Project({ params }: { params: Params }) {
  const { locale, post, alternates } = await resolveProject(params);
  const { sobremi, person, trabajos, servicios, getServicePage, servicePages, servicePath, formatPrice, minPrice, ui } =
    getResources(locale);
  const href = (path: string) => localizeHref(path, locale);
  const postPath = alternates[locale]!;

  const avatars =
    post.metadata.team?.map((person) => ({
      src: person.avatar,
    })) || [];

  const { client, industry, location, stack = [], link } = post.metadata;
  const servicePage = post.metadata.service ? getServicePage(post.metadata.service) : undefined;
  // The main service plus every other service page that lists this project as a case
  const relatedServices = [
    ...(servicePage ? [servicePage] : []),
    ...servicePages.filter((page) => page !== servicePage && page.cases.includes(post.sourceSlug)),
  ];
  const isRepository = Boolean(link?.includes("github.com"));
  const sheet = [
    client && { label: ui.project.client, value: client },
    industry && { label: ui.project.industry, value: industry },
    location && { label: ui.project.location, value: location },
  ].filter((row): row is { label: string; value: string } => Boolean(row));

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="l">
      <PageAlternates alternates={alternates} />
      <Schema
        as="creativeWork"
        locale={locale}
        baseURL={baseURL}
        path={postPath}
        title={schemaHeadline(post.metadata)}
        description={post.metadata.summary}
        datePublished={post.metadata.publishedAt}
        dateModified={postLastModified(post)}
        image={projectImageUrl(post.metadata)}
        author={{
          name: person.name,
          url: `${baseURL}${href(sobremi.path)}`,
          image: `${baseURL}${person.avatar}`,
        }}
        breadcrumb={[
          { name: ui.nav.home, url: `${baseURL}${href("/")}` },
          { name: trabajos.label, url: `${baseURL}${href(trabajos.path)}` },
          { name: post.metadata.title, url: `${baseURL}${postPath}` },
        ]}
        extra={{
          creator: { "@id": schemaIds.person },
          ...(stack.length > 0 && { keywords: stack.join(", ") }),
          ...(industry && { genre: industry }),
          ...(location && { locationCreated: { "@type": "Place", name: location } }),
          ...(link && !isRepository && { sameAs: link }),
        }}
      />
      <Column maxWidth="xs" gap="16">
        <Button data-border="rounded" href={href(trabajos.path)} variant="tertiary" weight="default" size="s" prefixIcon="chevronLeft">
          {trabajos.label}
        </Button>
        <Heading variant="display-strong-s">{post.metadata.title}</Heading>
        <Text variant="body-default-l" onBackground="neutral-weak">
          {post.metadata.summary}
        </Text>
        {(sheet.length > 0 || relatedServices.length > 0 || stack.length > 0 || link) && (
          <Card direction="column" padding="20" gap="12" radius="l" fillWidth>
            {sheet.map((row) => (
              <Row key={row.label} gap="12">
                <Text variant="label-default-s" onBackground="neutral-weak" style={{ minWidth: "6rem" }}>
                  {row.label}
                </Text>
                <Text variant="body-default-s">{row.value}</Text>
              </Row>
            ))}
            {relatedServices.length > 0 && (
              <Row gap="12">
                <Text variant="label-default-s" onBackground="neutral-weak" style={{ minWidth: "6rem" }}>
                  {relatedServices.length > 1 ? ui.project.services : ui.project.service}
                </Text>
                <Row gap="12" wrap>
                  {relatedServices.map((related) => (
                    <SmartLink key={related.slug} href={href(servicePath(related.slug))}>
                      <Text variant="body-default-s">{related.name}</Text>
                    </SmartLink>
                  ))}
                </Row>
              </Row>
            )}
            {stack.length > 0 && (
              <Row gap="12">
                <Text variant="label-default-s" onBackground="neutral-weak" style={{ minWidth: "6rem" }}>
                  {ui.project.technologies}
                </Text>
                <Row gap="4" wrap>
                  {stack.map((tech) => (
                    <Tag key={tech} size="s">
                      {tech}
                    </Tag>
                  ))}
                </Row>
              </Row>
            )}
            {link && (
              <Row gap="12">
                <Text variant="label-default-s" onBackground="neutral-weak" style={{ minWidth: "6rem" }}>
                  {isRepository ? ui.project.code : ui.project.site}
                </Text>
                <SmartLink href={link} suffixIcon="arrowUpRightFromSquare">
                  <Text variant="body-default-s">{link.replace(/^https?:\/\//, "").replace(/\/$/, "")}</Text>
                </SmartLink>
              </Row>
            )}
          </Card>
        )}
      </Column>
      {post.metadata.images.length > 0 && (
        <SmartImage
          priority
          aspectRatio="16 / 9"
          radius="m"
          alt={ui.project.screenshotAlt(post.metadata.title)}
          src={post.metadata.images[0]}
        />
      )}
      <Column style={{ margin: "auto" }} as="article" maxWidth="xs">
        <Flex gap="12" marginBottom="24" vertical="center">
          {post.metadata.team && <AvatarGroup reverse avatars={avatars} size="m" />}
          <Text variant="body-default-s" onBackground="neutral-weak">
            {post.metadata.publishedAt && formatDate(post.metadata.publishedAt, false, locale)}
          </Text>
        </Flex>
        <CustomMDX source={post.content} imageAlt={post.metadata.title} prioritizeFirstImage={false} locale={locale} />
        <TranslatedNotice locale={locale} originalHref={alternates.es} />
        {servicePage && (
          <Card direction="column" padding="24" gap="12" radius="l" marginTop="40" background="brand-alpha-weak">
            <Heading as="h2" variant="heading-strong-l" wrap="balance">
              {ui.project.ctaTitle}
            </Heading>
            <Text variant="body-default-m" onBackground="neutral-weak">
              {ui.project.ctaText(
                servicePage.name,
                servicePage.serviceType.toLowerCase(),
                formatPrice(minPrice(servicePage.slug)),
              )}
            </Text>
            <Row gap="12" wrap paddingTop="4">
              <Button href={href(servicePath(servicePage.slug))} variant="secondary" size="s" arrowIcon>
                {ui.common.seeServiceAndPrices}
              </Button>
              <Button href={servicios.cta.whatsappHref} variant="primary" size="s" prefixIcon="whatsapp">
                {servicios.cta.whatsappLabel}
              </Button>
            </Row>
          </Card>
        )}
      </Column>
      <ScrollToHash />
    </Column>
  );
}
