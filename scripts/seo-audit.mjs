#!/usr/bin/env node
// SEO audit of a running instance of the site.
// Usage: node scripts/seo-audit.mjs [baseUrl]   (default http://localhost:3000)
// Checks every page in the sitemap plus tag and pagination pages:
//   status 200, single <h1>, title <= 60, description 120-160, absolute www canonical,
//   absolute og:image that answers 200 with X-Robots-Tag: noindex, BreadcrumbList on posts,
//   services and projects, heading ids neither empty nor repeated.
// Sitemap pages also must not be noindex, must have their own URL as canonical, reciprocal
// hreflang and a title and description no other sitemap page uses.
// /og must answer noindex and never 5xx for awkward titles (empty, 500 chars, dashes, double encoding).
// Posts with `noindex: true` in their Spanish frontmatter must, in every language, answer noindex, follow
// and stay out of the sitemap; they are exempt from the incoming-link warning.
// Warns (without failing) about posts linked from fewer than MIN_INCOMING other posts of their language.
// Exits with code 1 when any check fails, so it can run in CI.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CANONICAL_ORIGIN = 'https://www.salvacastro.com.ar'
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '')

const TITLE_MAX = 60
const DESC_MIN = 120
const DESC_MAX = 160
const MIN_INCOMING = 3
const LOCALE_PREFIX = /^\/(en|pt)(?=\/|$)/
// Blog posts in every language: /blog/<slug>, /en/blog/<slug>, /pt/blog/<slug>
const POST = /^(?:\/(?:en|pt))?\/blog\/(?!tag\/|page\/)[^/]+$/
const NEEDS_BREADCRUMB = /^(?:\/(?:en|pt))?\/(blog\/(?!tag\/|page\/)[^/]+|servicios\/[^/]+|services\/[^/]+|servicos\/[^/]+|trabajos\/[^/]+|work\/[^/]+|trabalhos\/[^/]+)$/

const decodeEntities = (text) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")

const meta = (html, attr, name) => {
  const re = new RegExp(`<meta[^>]*${attr}="${name}"[^>]*content="([^"]*)"`, 'i')
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${name}"`, 'i')
  const match = html.match(re) || html.match(alt)
  return match ? decodeEntities(match[1]) : undefined
}

/** Maps a production URL to the instance under test. */
const local = (url) => url.replace(CANONICAL_ORIGIN, base)

/** Path of an absolute or relative URL, without trailing slash (except the home page) */
const pathOf = (url) => {
  const { pathname } = new URL(url, CANONICAL_ORIGIN)
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}
const localeOf = (path) => path.match(LOCALE_PREFIX)?.[1] ?? 'es'

async function sitemapPaths () {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]))
}

async function discoveredPaths () {
  // Tag pages below the index threshold and /blog/page/N are not in the sitemap but are crawlable
  const html = await (await fetch(`${base}/blog`)).text()
  const tags = [...html.matchAll(/href="(\/blog\/tag\/[^"#?]+)"/g)].map((m) => m[1])
  const pages = [...html.matchAll(/href="(\/blog\/page\/\d+)"/g)].map((m) => m[1])
  return [...tags, ...pages]
}

const isNoindex = (value) => /noindex/i.test(value || '')

/** Paths, in every language, of the posts marked `noindex: true` in their Spanish file */
function noindexPostPaths () {
  const dir = path.join(ROOT, 'src', 'app', 'blog', 'posts')
  const out = []
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
    if (matter(fs.readFileSync(path.join(dir, file), 'utf-8')).data.noindex !== true) continue
    const slug = file.replace(/\.mdx$/, '')
    out.push(`/blog/${slug}`)
    for (const locale of ['en', 'pt']) {
      const translation = path.join(ROOT, 'src', 'i18n', 'content', locale, 'blog', file)
      if (!fs.existsSync(translation)) continue
      out.push(`/${locale}/blog/${matter(fs.readFileSync(translation, 'utf-8')).data.slug || slug}`)
    }
  }
  return out
}

const ogStatusCache = new Map()
async function ogStatus (url) {
  if (!ogStatusCache.has(url)) {
    ogStatusCache.set(
      url,
      fetch(local(url))
        .then(async (res) => {
          await res.arrayBuffer()
          // Only the generated images must stay out of the index; static covers are fine
          const generated = new URL(url).pathname === '/og'
          const robots = !generated || isNoindex(res.headers.get('x-robots-tag')) ? '' : ' (no X-Robots-Tag: noindex)'
          return `${res.status} ${res.headers.get('content-type') || ''}${robots}`
        })
        .catch((e) => `ERR ${e.message}`)
    )
  }
  return ogStatusCache.get(url)
}

/** Ids of the <h1>-<h6> elements in document order ('' for an empty id attribute) */
function headingIds (html) {
  return [...html.matchAll(/<h[1-6]\b([^>]*)>/gi)]
    .map((m) => m[1].match(/\bid="([^"]*)"/i))
    .filter(Boolean)
    .map((m) => m[1])
}

/** Internal paths this page links to (attribute hrefs only, not the RSC payload) */
function linkedPaths (html) {
  const out = new Set()
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const value = decodeEntities(href)
    if (!value.startsWith('/') && !value.startsWith(CANONICAL_ORIGIN)) continue
    if (value.startsWith('//')) continue
    out.add(pathOf(value))
  }
  return out
}

async function audit (path, inSitemap) {
  const problems = []
  const res = await fetch(`${base}${path}`, { redirect: 'manual' })
  if (res.status !== 200) return { path, inSitemap, problems: [`status ${res.status}`] }
  const html = await res.text()

  const h1s = html.match(/<h1[\s>]/gi) || []
  if (h1s.length !== 1) problems.push(`${h1s.length} <h1>`)

  const titleMatch = html.match(/<title>([^<]*)<\/title>/i)
  const title = titleMatch ? decodeEntities(titleMatch[1]) : ''
  if (!title) problems.push('no <title>')
  else if (title.length > TITLE_MAX) problems.push(`title ${title.length} > ${TITLE_MAX}: "${title}"`)

  const description = meta(html, 'name', 'description') || ''
  if (description.length < DESC_MIN || description.length > DESC_MAX) {
    problems.push(`description ${description.length} (want ${DESC_MIN}-${DESC_MAX}): "${description}"`)
  }

  const robots = meta(html, 'name', 'robots')
  const noindex = isNoindex(robots) || isNoindex(res.headers.get('x-robots-tag'))
  const nofollow = /nofollow/i.test(robots || '')
  if (inSitemap && noindex) problems.push('noindex but listed in the sitemap')

  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1]
  if (!canonical) problems.push('no canonical')
  else if (!canonical.startsWith(`${CANONICAL_ORIGIN}/`) && canonical !== CANONICAL_ORIGIN) {
    problems.push(`canonical not absolute www: ${canonical}`)
  } else if (inSitemap && pathOf(canonical) !== path) {
    problems.push(`canonical points elsewhere: ${canonical}`)
  }

  const ogImage = meta(html, 'property', 'og:image')
  if (!ogImage) problems.push('no og:image')
  else if (!ogImage.startsWith(`${CANONICAL_ORIGIN}/`) || /^https?:\/\/[^/]+\/https?:/i.test(ogImage)) {
    problems.push(`og:image malformed: ${ogImage}`)
  } else {
    const status = await ogStatus(ogImage)
    if (!/^200 image\/\S+$/.test(status)) problems.push(`og:image ${status}: ${ogImage}`)
  }

  if (NEEDS_BREADCRUMB.test(path) && !html.includes('"BreadcrumbList"')) problems.push('no BreadcrumbList')

  const ids = headingIds(html)
  const empty = ids.filter((id) => !id.trim()).length
  if (empty) problems.push(`${empty} heading(s) with an empty id`)
  const seen = new Set()
  const repeated = new Set(ids.filter((id) => id && (seen.has(id) || !seen.add(id))))
  if (repeated.size) problems.push(`repeated heading ids: ${[...repeated].join(', ')}`)

  // hreflang alternates, whatever the attribute order
  const alternates = new Map()
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    if (!/\brel="alternate"/i.test(tag)) continue
    const lang = tag.match(/\bhreflang="([^"]+)"/i)?.[1]
    const href = tag.match(/\bhref="([^"]+)"/i)?.[1]
    if (lang && href) alternates.set(lang.toLowerCase(), pathOf(decodeEntities(href)))
  }

  return { path, inSitemap, noindex, nofollow, problems, title, description, alternates, links: linkedPaths(html) }
}

/** /og must never fail for odd titles and must keep generated images out of the index */
async function auditOg () {
  const titles = {
    'empty title': '',
    '500 characters': 'a'.repeat(500),
    'en dash': encodeURIComponent('Precios 2026 – Argentina'),
    'double encoded': encodeURIComponent(encodeURIComponent('¿Cuánto cuesta? – Guía')),
    'malformed escape': '%E0%A4%A'
  }
  const results = []
  for (const [label, value] of Object.entries(titles)) {
    const problems = []
    const url = `${base}/og?title=${value}`
    try {
      const res = await fetch(url)
      await res.arrayBuffer()
      if (res.status >= 500) problems.push(`status ${res.status}`)
      if (!isNoindex(res.headers.get('x-robots-tag'))) problems.push('no X-Robots-Tag: noindex')
    } catch (e) {
      problems.push(`ERR ${e.message}`)
    }
    results.push({ path: `/og (${label})`, problems })
  }
  return results
}

const sitemap = await sitemapPaths()
const sitemapSet = new Set(sitemap)
const paths = [...new Set([...sitemap, ...(await discoveredPaths())])]
const results = []
for (const path of paths) results.push(await audit(path, sitemapSet.has(path)))

// Posts marked noindex: noindex, follow in every language and never in the sitemap
for (const path of noindexPostPaths()) {
  const page = results.find((r) => r.path === path) ?? (await audit(path, false))
  if (!results.includes(page)) results.push(page)
  if (sitemapSet.has(path)) page.problems.push('marked noindex but listed in the sitemap')
  if (!page.noindex) page.problems.push('marked noindex but served without noindex')
  if (page.nofollow) page.problems.push('marked noindex but served with nofollow')
}
const byPath = new Map(results.map((r) => [r.path, r]))

// hreflang: every alternate must exist and point back to this page
for (const page of results) {
  if (!page.inSitemap || !page.alternates) continue
  for (const [lang, target] of page.alternates) {
    if (target === page.path) continue
    const other = byPath.get(target)
    if (!other || !other.alternates) {
      page.problems.push(`hreflang ${lang} -> ${target} is not an audited page`)
    } else if (![...other.alternates.values()].includes(page.path)) {
      page.problems.push(`hreflang ${lang} -> ${target} does not link back`)
    }
  }
}

// Titles and descriptions must be unique among the indexable sitemap pages
for (const field of ['title', 'description']) {
  const owners = new Map()
  for (const page of results) {
    if (!page.inSitemap || page.noindex || !page[field]) continue
    owners.set(page[field], [...(owners.get(page[field]) || []), page.path])
  }
  for (const [value, pages] of owners) {
    if (pages.length < 2) continue
    for (const path of pages) {
      byPath.get(path).problems.push(`duplicate ${field} (also ${pages.filter((p) => p !== path).join(', ')}): "${value}"`)
    }
  }
}

results.push(...(await auditOg()))

const failing = results.filter((r) => r.problems.length > 0)
for (const { path, problems } of failing) {
  console.log(`✗ ${path}`)
  for (const problem of problems) console.log(`    ${problem}`)
}

// Incoming links between posts of the same language (a warning: small tags may not reach it)
const posts = results.filter((r) => r.links && POST.test(r.path) && !r.noindex)
const incoming = new Map(posts.map((p) => [p.path, new Set()]))
for (const source of posts) {
  for (const target of source.links) {
    if (target !== source.path && incoming.has(target) && localeOf(target) === localeOf(source.path)) {
      incoming.get(target).add(source.path)
    }
  }
}
const weak = [...incoming].filter(([, sources]) => sources.size < MIN_INCOMING)
if (weak.length) {
  console.log(`\n⚠ ${weak.length} post(s) linked from fewer than ${MIN_INCOMING} posts of their language:`)
  for (const [path, sources] of weak) console.log(`    ${sources.size}  ${path}`)
}
if (incoming.size) {
  const counts = [...incoming.values()].map((s) => s.size)
  console.log(`\nIncoming links between posts: min ${Math.min(...counts)}, ${posts.length} posts`)
}

console.log(`\n${results.length - failing.length}/${results.length} checks pass`)
process.exit(failing.length > 0 ? 1 : 0)
