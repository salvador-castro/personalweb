import type { MetadataRoute } from "next";
import { newestLastModified, postLastModified } from "@/app/utils/utils";
import { baseURL, routes as routesConfig } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { MIN_POSTS_TO_INDEX_TAG } from "@/app/utils/tags";
import { defaultLocale, htmlLang, locales, type Locale } from "@/i18n/config";
import { entryAlternates, getBlogTags, getEntries, pageAlternates, tagHref } from "@/i18n/content";

export const dynamic = "force-static";

type ChangeFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

const routePriority: Record<string, number> = {
  "/": 1.0,
  "/servicios": 0.9,
  "/sobre-mi": 0.8,
  "/trabajos": 0.8,
  "/blog": 0.8,
};

const routeChangeFrequency: Record<string, ChangeFrequency> = {
  "/": "weekly",
  "/servicios": "monthly",
  "/sobre-mi": "monthly",
  "/trabajos": "monthly",
  "/blog": "weekly",
};

// The home is listed without a trailing slash, as before
const absolute = (path: string) => `${baseURL}${path === "/" ? "" : path}`;

/**
 * One <url> per language version, each listing all its versions as xhtml:link hreflang
 * alternates (that's how Google pairs the translations, even before they are linked anywhere).
 */
function withAlternates(
  alternates: Partial<Record<Locale, string>>,
  entry: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">,
): MetadataRoute.Sitemap {
  const available = locales.filter((locale) => alternates[locale]);
  const languages =
    available.length > 1
      ? {
          ...Object.fromEntries(available.map((locale) => [htmlLang[locale], absolute(alternates[locale]!)])),
          ...(alternates[defaultLocale] && { "x-default": absolute(alternates[defaultLocale]!) }),
        }
      : undefined;

  return available.map((locale) => ({
    url: absolute(alternates[locale]!),
    ...entry,
    ...(languages && { alternates: { languages } }),
  }));
}

// Every lastmod comes from content dates, never from the build date
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { servicePages, servicePath, servicePagesUpdatedAt, pricing, sobremi, home } = getResources(defaultLocale);
  // Posts marked noindex stay out of the sitemap in every language
  const allBlogPosts = getEntries("blog", defaultLocale).filter((post) => !post.metadata.noindex);
  const allProjects = getEntries("trabajos", defaultLocale);

  // Translations share the Spanish dates: the content is the same
  const blogs = allBlogPosts.flatMap((post) =>
    withAlternates(entryAlternates("blog", post.sourceSlug), {
      lastModified: postLastModified(post),
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  const trabajos = allProjects.flatMap((post) =>
    withAlternates(entryAlternates("trabajos", post.sourceSlug), {
      lastModified: postLastModified(post),
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  // Service pages change when prices or their copy change
  const servicesLastModified = [pricing.updatedAt, servicePagesUpdatedAt].sort().at(-1);

  const servicios = routesConfig["/servicios"]
    ? servicePages.flatMap((page) =>
        withAlternates(pageAlternates(servicePath(page.slug)), {
          lastModified: servicesLastModified,
          changeFrequency: "monthly",
          priority: 0.9,
        }),
      )
    : [];

  const newestPost = newestLastModified(allBlogPosts);
  const newestProject = newestLastModified(allProjects);

  const routeLastModified: Record<string, string | undefined> = {
    // The home lists services, the featured project and the latest posts
    "/": [newestPost, newestProject, servicesLastModified, home.updatedAt].filter(Boolean).sort().at(-1),
    "/servicios": servicesLastModified,
    "/sobre-mi": sobremi.updatedAt,
    "/trabajos": newestProject,
    "/blog": newestPost,
  };

  const activeRoutes = Object.keys(routesConfig).filter((route) => routesConfig[route as keyof typeof routesConfig]);

  const routes = activeRoutes.flatMap((route) =>
    withAlternates(pageAlternates(route), {
      lastModified: routeLastModified[route],
      changeFrequency: routeChangeFrequency[route] ?? "monthly",
      priority: routePriority[route] ?? 0.5,
    }),
  );

  // Thin tags are noindex (see blog/tag/[tag]/page.tsx), so they stay out of the sitemap
  const indexedTags = new Map<string, Partial<Record<Locale, string>>>();
  const tagLastModified = new Map<string, string | undefined>();
  for (const locale of locales) {
    for (const tag of getBlogTags(locale)) {
      if (tag.posts.length < MIN_POSTS_TO_INDEX_TAG) continue;
      indexedTags.set(tag.sourceName, { ...indexedTags.get(tag.sourceName), [locale]: tagHref(tag.sourceName, locale) });
      if (locale === defaultLocale) tagLastModified.set(tag.sourceName, newestLastModified(tag.posts));
    }
  }
  const tagPages = [...indexedTags.entries()].flatMap(([sourceName, alternates]) =>
    withAlternates(alternates, {
      lastModified: tagLastModified.get(sourceName),
      changeFrequency: "weekly",
      priority: 0.6,
    }),
  );

  // /blog/page/N stay indexable (each post is linked from them) but out of the sitemap:
  // the posts themselves are listed above with their real lastmod
  return [...routes, ...servicios, ...blogs, ...trabajos, ...tagPages];
}
