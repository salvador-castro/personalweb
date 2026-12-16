import { notFound } from "next/navigation";
import { MIN_POSTS_TO_INDEX_TAG } from "@/app/utils/tags";
import { Column, Grid, Heading, Tag, Text } from "@/once-ui/components";
import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { Meta, Schema } from "@/once-ui/modules";
import Post from "@/components/blog/Post";
import { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { tagSlug } from "@/app/utils/tags";
import { PageAlternates } from "@/i18n/client";
import { getBlogTags, localizeHref, tagHref, toPostCard } from "@/i18n/content";

type Params = Promise<{ locale: string; tag: string }>;

export const dynamicParams = false;

export async function generateStaticParams() {
  return locales.flatMap((locale) => getBlogTags(locale).map((tag) => ({ locale, tag: tag.slug })));
}

async function resolveTag(params: Params) {
  const { locale: rawLocale, tag: slug } = await params;
  const locale = rawLocale as Locale;
  const tag = getBlogTags(locale).find((item) => item.slug === slug);
  if (!tag) notFound();
  // Tag copy is keyed by the slug of the Spanish name
  const content = getResources(locale).tagContent[tagSlug(tag.sourceName)];
  const alternates = Object.fromEntries(
    locales
      .filter((code) => getBlogTags(code).some((item) => item.sourceName === tag.sourceName))
      .map((code) => [code, tagHref(tag.sourceName, code)]),
  ) as Partial<Record<Locale, string>>;
  return { locale, tag, content, alternates };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, tag, content, alternates } = await resolveTag(params);
  const { blog, person, ui } = getResources(locale);

  return {
    ...Meta.generate({
      title: content?.title ?? `${tag.name} – ${blog.title}`,
      description: content?.description ?? ui.blog.tagDescription(tag.name, person.name),
      baseURL: baseURL,
      path: alternates[locale],
      locale,
      languages: alternates,
    }),
    // Thin tag pages: keep them out of the index but let Google follow their posts
    ...(tag.posts.length < MIN_POSTS_TO_INDEX_TAG && {
      robots: { index: false, follow: true },
    }),
  };
}

export default async function TagPage({ params }: { params: Params }) {
  const { locale, tag, content, alternates } = await resolveTag(params);
  const { blog, person, ui } = getResources(locale);
  const path = alternates[locale]!;

  return (
    <Column maxWidth="s">
      <PageAlternates alternates={alternates} />
      <Schema
        as="blog"
        locale={locale}
        baseURL={baseURL}
        title={content?.title ?? `${tag.name} – ${blog.title}`}
        description={content?.description ?? ui.blog.tagDescription(tag.name, person.name)}
        path={path}
        author={{
          name: person.name,
          url: `${baseURL}${localizeHref("/sobre-mi", locale)}`,
          image: `${baseURL}${person.avatar}`,
        }}
        breadcrumb={[
          { name: ui.nav.home, url: `${baseURL}${localizeHref("/", locale)}` },
          { name: blog.label, url: `${baseURL}${localizeHref(blog.path, locale)}` },
          { name: tag.name, url: `${baseURL}${path}` },
        ]}
      />
      <Heading marginBottom="xs" variant="display-strong-m">
        {tag.name}
      </Heading>
      <Heading as="p" marginBottom="m" variant="body-default-l">
        {ui.blog.taggedWith} <Tag label={tag.name} variant="brand" /> {ui.blog.taggedIn} {blog.title}
      </Heading>
      {content && (
        <Column gap="12" marginBottom="l">
          {content.intro.map((paragraph) => (
            <Text key={paragraph} as="p" variant="body-default-m" onBackground="neutral-weak">
              {paragraph}
            </Text>
          ))}
        </Column>
      )}
      <Grid columns="1" fillWidth marginBottom="40" gap="12">
        {tag.posts.map((post) => (
          <Post key={post.slug} post={toPostCard(post, locale)} thumbnail direction="column" />
        ))}
      </Grid>
    </Column>
  );
}
