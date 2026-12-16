import { baseURL } from "@/app/resources";
import { getResources } from "@/app/resources/i18n";
import { locales, type Locale } from "@/i18n/config";

const rssLanguage: Record<Locale, string> = { es: "es", en: "en", pt: "pt-br" };
import { entryPath, getSortedEntries, localizeHref } from "@/i18n/content";
import { tagName } from "@/i18n/paths";

export const dynamic = "force-static";
export const dynamicParams = false;

// /rss.xml (Spanish, rewritten to /es/rss.xml by the middleware), /en/rss.xml and /pt/rss.xml
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const { person, blog } = getResources(locale);
  const posts = getSortedEntries("blog", locale);
  const feedPath = `${localizeHref("/", locale).replace(/\/$/, "")}/rss.xml`;

  const items = posts
    .map((post) => {
      const url = `${baseURL}${entryPath("blog", post, locale)}`;
      const pubDate = new Date(post.metadata.publishedAt).toUTCString();

      return `    <item>
      <title>${escapeXml(post.metadata.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.metadata.summary)}</description>
      ${post.metadata.tag ? `<category>${escapeXml(tagName(post.metadata.tag, locale))}</category>` : ""}
      <author>${escapeXml(person.email)} (${escapeXml(person.name)})</author>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(blog.title)}</title>
    <link>${baseURL}${localizeHref(blog.path, locale)}</link>
    <atom:link href="${baseURL}${feedPath}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(blog.description.replace(/\s+/g, " ").trim())}</description>
    <language>${rssLanguage[locale]}</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
