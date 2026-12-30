import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomMDX } from "@/components/mdx";
import { metaTitle, postLastModified, schemaHeadline } from "@/app/utils/utils";
import { AvatarGroup, Button, Column, Heading, HeadingNav, Icon, Row, Tag, Text } from "@/once-ui/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { formatDate } from "@/app/utils/formatDate";
import { locales, type Locale } from "@/i18n/config";
import { PageAlternates } from "@/i18n/client";
import { entryAlternates, findEntry, getEntries, localizeHref, tagHref } from "@/i18n/content";
import { tagName } from "@/i18n/paths";
import { TranslatedNotice } from "@/components/TranslatedNotice";
import { absoluteUrl, ogImageUrl } from "@/app/utils/url";
import ScrollToHash from "@/components/ScrollToHash";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { Faq } from "@/components/Faq";
import { faqNode } from "@/app/utils/structuredData";
import { Metadata } from 'next';
import { Meta, Schema } from "@/once-ui/modules";

// Unknown slugs must return a real 404 instead of a streamed 200
export const dynamicParams = false;

type Params = Promise<{ locale: string; slug: string }>;

export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  return locales.flatMap((locale) => getEntries("blog", locale).map((post) => ({ locale, slug: post.slug })));
}

async function resolvePost(params: Params) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const post = findEntry("blog", locale, decodeURIComponent(slug));
  if (!post) notFound();
  return { locale, post, alternates: entryAlternates("blog", post.sourceSlug) };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, post, alternates } = await resolvePost(params);
  const { person, sobremi } = getResources(locale);

  return {
    ...Meta.generate({
      title: metaTitle(post.metadata),
      description: post.metadata.summary,
      baseURL: baseURL,
      image: postImageUrl(post.metadata),
      path: alternates[locale],
      type: "article",
      publishedTime: post.metadata.publishedAt,
      modifiedTime: postLastModified(post),
      author: {
        name: person.name,
        url: `${baseURL}${localizeHref(sobremi.path, locale)}`,
      },
      locale,
      languages: alternates,
    }),
    // Posts marked noindex (thin or dated news): out of the index, but their links are followed
    ...(post.metadata.noindex && { robots: { index: false, follow: true } }),
  };
}

function postImageUrl(metadata: { image?: string; title: string }) {
  return metadata.image ? absoluteUrl(metadata.image) : ogImageUrl(metadata.title);
}

export default async function Blog({ params }: { params: Params }) {
  const { locale, post, alternates } = await resolvePost(params);
  const { sobremi, blog, person, ui } = getResources(locale);

  const avatars =
    post.metadata.team?.map((person) => ({
      src: person.avatar,
    })) || [];

  const postPath = alternates[locale]!;
  const postUrl = `${baseURL}${postPath}`;
  const faq = post.metadata.faq ?? [];
  // Dates are YYYY-MM-DD strings, so they compare as text
  const { publishedAt, updatedAt } = post.metadata;
  const showUpdated = Boolean(publishedAt && updatedAt && updatedAt > publishedAt);

  return (
    <Row fillWidth>
      <Row maxWidth={12} hide="m"/>
      <Row fillWidth horizontal="center">
        <Column as="section" maxWidth="xs" gap="l">
          <PageAlternates alternates={alternates} />
          <Schema
            as="blogPosting"
            locale={locale}
            baseURL={baseURL}
            path={postPath}
            title={schemaHeadline(post.metadata)}
            description={post.metadata.summary}
            datePublished={post.metadata.publishedAt}
            dateModified={postLastModified(post)}
            image={postImageUrl(post.metadata)}
            author={{
              name: person.name,
              url: `${baseURL}${localizeHref(sobremi.path, locale)}`,
              image: `${baseURL}${person.avatar}`,
            }}
            breadcrumb={[
              { name: ui.nav.home, url: `${baseURL}${localizeHref("/", locale)}` },
              { name: blog.label, url: `${baseURL}${localizeHref(blog.path, locale)}` },
              { name: post.metadata.title, url: postUrl },
            ]}
            graph={faq.length > 0 ? [faqNode(faq, postUrl, locale)] : undefined}
          />
          <Button data-border="rounded" href={localizeHref(blog.path, locale)} weight="default" variant="tertiary" size="s" prefixIcon="chevronLeft">
            {ui.blog.back}
          </Button>
          <Heading variant="display-strong-s">{post.metadata.title}</Heading>
          <Row gap="12" vertical="center">
            {avatars.length > 0 && <AvatarGroup size="s" avatars={avatars} />}
            <Text variant="body-default-s" onBackground="neutral-weak">
              {publishedAt && <time dateTime={publishedAt}>{formatDate(publishedAt, false, locale)}</time>}
              {showUpdated && (
                <>
                  {" · "}
                  <time dateTime={updatedAt}>{ui.blog.updatedOn(formatDate(updatedAt!, false, locale))}</time>
                </>
              )}
            </Text>
            {post.metadata.tag && (
              <Link href={tagHref(post.metadata.tag, locale)}>
                <Tag label={tagName(post.metadata.tag, locale)} variant="neutral" />
              </Link>
            )}
          </Row>
          <Column as="article" fillWidth>
            <CustomMDX source={post.content} imageAlt={post.metadata.title} locale={locale} />
            <TranslatedNotice locale={locale} originalHref={alternates.es} />
          </Column>
          {faq.length > 0 && <Faq id="preguntas-frecuentes" items={faq} title={ui.faq.title} />}
          <RelatedPosts post={post} locale={locale} />
          <ScrollToHash />
        </Column>
    </Row>
    <Column maxWidth={12} paddingLeft="40" fitHeight position="sticky" top="80" gap="16" hide="m">
      <Row
        gap="12"
        paddingLeft="2"
        vertical="center"
        onBackground="neutral-medium"
        textVariant="label-default-s"
      >
        <Icon name="document" size="xs" />
        {ui.blog.onThisPage}
      </Row>
      <HeadingNav fitHeight/>
    </Column>
    </Row>
  );
}
