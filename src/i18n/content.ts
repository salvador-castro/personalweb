// Localized posts and projects (server only: reads the file system).
// The Spanish .mdx files are the source of truth. Translations live in
// src/i18n/content/<locale>/<collection>/<spanish-slug>.mdx and are written by scripts/translate.mjs:
// they only carry the translated text (title, summary, FAQ, body...) plus their own `slug`;
// dates, images, tags and links always come from the Spanish file.
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getPosts, type BlogPost } from "@/app/utils/utils";
import { ogImagePath } from "@/app/utils/url";
import { defaultLocale, locales, type Locale } from "./config";
import { localizePath, localizedTagSlug, tagName, type Collection } from "./paths";

export type { Collection } from "./paths";

const SOURCE_DIRS: Record<Collection, string[]> = {
  blog: ["src", "app", "blog", "posts"],
  trabajos: ["src", "app", "trabajos", "projects"],
};

export const TRANSLATIONS_DIR = path.join(process.cwd(), "src", "i18n", "content");

/** Frontmatter fields a translation may override; everything else comes from the Spanish source */
const TRANSLATED_FIELDS = ["title", "seoTitle", "summary", "faq", "industry", "location"] as const;

export type Entry = BlogPost & {
  /** Slug of the Spanish source file: the stable key shared by every language */
  sourceSlug: string;
  locale: Locale;
};

const cache = new Map<string, Entry[]>();
const useCache = process.env.NODE_ENV === "production";

function readTranslation(collection: Collection, locale: Locale, source: BlogPost): Entry | undefined {
  const file = path.join(TRANSLATIONS_DIR, locale, collection, `${source.slug}.mdx`);
  if (!fs.existsSync(file)) return undefined;

  const { data, content } = matter(fs.readFileSync(file, "utf-8"));
  const metadata = { ...source.metadata };
  for (const field of TRANSLATED_FIELDS) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== "") {
      (metadata as Record<string, unknown>)[field] = data[field];
    }
  }
  if (Array.isArray(metadata.faq)) {
    metadata.faq = metadata.faq.filter((item) => item?.question && item?.answer);
  }
  // A cover that fell back to the generated OG image should show the translated title
  if (metadata.image?.startsWith("/og?")) metadata.image = ogImagePath(metadata.title);

  return {
    slug: typeof data.slug === "string" && data.slug ? data.slug : source.slug,
    sourceSlug: source.slug,
    locale,
    metadata,
    content,
  };
}

/** Posts or projects available in a locale (Spanish: all of them; others: only the translated ones). */
export function getEntries(collection: Collection, locale: Locale): Entry[] {
  const key = `${collection}:${locale}`;
  const cached = useCache ? cache.get(key) : undefined;
  if (cached) return cached;

  const sources = getPosts(SOURCE_DIRS[collection]);
  const entries =
    locale === defaultLocale
      ? sources.map((post) => ({ ...post, sourceSlug: post.slug, locale }))
      : sources.flatMap((post) => readTranslation(collection, locale, post) ?? []);

  if (useCache) cache.set(key, entries);
  return entries;
}

/** Entries sorted newest first */
export function getSortedEntries(collection: Collection, locale: Locale): Entry[] {
  return [...getEntries(collection, locale)].sort(
    (a, b) => new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
}

export function findEntry(collection: Collection, locale: Locale, slug: string): Entry | undefined {
  return getEntries(collection, locale).find((entry) => entry.slug === slug);
}

/** Localized slug of a post or project from its Spanish slug */
export function lookupSlug(collection: Collection, sourceSlug: string, locale: Locale): string | undefined {
  return getEntries(collection, locale).find((entry) => entry.sourceSlug === sourceSlug)?.slug;
}

/** localizePath with the post and project slugs resolved from disk */
export function localizeHref(href: string, locale: Locale): string {
  return localizePath(href, locale, lookupSlug);
}

/** Public path of an entry in its own locale */
export function entryPath(collection: Collection, entry: Pick<Entry, "sourceSlug">, locale: Locale): string {
  return localizeHref(`/${collection}/${entry.sourceSlug}`, locale);
}

/** Public path of a post or project in every locale where it exists */
export function entryAlternates(collection: Collection, sourceSlug: string): Partial<Record<Locale, string>> {
  const result: Partial<Record<Locale, string>> = {};
  for (const locale of locales) {
    if (locale === defaultLocale || lookupSlug(collection, sourceSlug, locale)) {
      result[locale] = localizeHref(`/${collection}/${sourceSlug}`, locale);
    }
  }
  return result;
}

/** Public path of a static page (or any internal path without slugs) in every locale */
export function pageAlternates(internalPath: string): Record<Locale, string> {
  return Object.fromEntries(locales.map((locale) => [locale, localizeHref(internalPath, locale)])) as Record<
    Locale,
    string
  >;
}

/** Projects' localized slugs, small enough to hand to client components */
export function projectSlugMap(locale: Locale): Record<string, string> {
  return Object.fromEntries(getEntries("trabajos", locale).map((entry) => [entry.sourceSlug, entry.slug]));
}

export interface BlogTag {
  /** Name shown in this locale */
  name: string;
  /** Spanish name, as written in the posts */
  sourceName: string;
  /** Public slug in this locale */
  slug: string;
  posts: Entry[];
}

/** Blog tags of a locale with their posts, newest first. */
export function getBlogTags(locale: Locale): BlogTag[] {
  const tags = new Map<string, BlogTag>();
  for (const post of getSortedEntries("blog", locale)) {
    const sourceName = post.metadata.tag;
    if (!sourceName) continue;
    const slug = localizedTagSlug(sourceName, locale);
    if (!tags.has(slug)) tags.set(slug, { name: tagName(sourceName, locale), sourceName, slug, posts: [] });
    tags.get(slug)!.posts.push(post);
  }
  return [...tags.values()];
}

/** Public path of a tag page from the tag's Spanish name */
export function tagHref(sourceName: string, locale: Locale): string {
  return `${localizeHref("/blog", locale)}/tag/${localizedTagSlug(sourceName, locale)}`;
}

/** What a post card needs (no body), with its links already resolved for the locale */
export interface PostCard {
  slug: string;
  href: string;
  metadata: { title: string; publishedAt: string; image?: string; tag?: string };
  tagName?: string;
  tagHref?: string;
}

export function toPostCard(post: Entry, locale: Locale): PostCard {
  const tag = post.metadata.tag || undefined;
  return {
    slug: post.slug,
    href: entryPath("blog", post, locale),
    metadata: {
      title: post.metadata.title,
      publishedAt: post.metadata.publishedAt,
      image: post.metadata.image,
      tag,
    },
    ...(tag && { tagName: tagName(tag, locale), tagHref: tagHref(tag, locale) }),
  };
}
