import { notFound, redirect } from 'next/navigation'
import { Metadata } from 'next'
import { Column, Heading } from '@/once-ui/components'
import { BlogPage, getTotalPages, pageHref } from '@/components/blog/BlogPagination'
import { baseURL } from '@/app/resources'
import { getResources } from '@/app/resources/i18n'
import { ogImageUrl } from '@/app/utils/url'
import { Meta, Schema } from '@/once-ui/modules'
import { locales, type Locale } from '@/i18n/config'
import { PageAlternates } from '@/i18n/client'

type Params = Promise<{ locale: string, page: string }>

export const dynamicParams = false

export async function generateStaticParams () {
  return locales.flatMap((locale) =>
    Array.from({ length: getTotalPages(locale) }, (_, i) => ({ locale, page: String(i + 1) }))
  )
}

/** The same page number in the languages that have that many pages */
function alternatesFor (page: number): Partial<Record<Locale, string>> {
  return Object.fromEntries(
    locales.filter((locale) => page <= getTotalPages(locale)).map((locale) => [locale, pageHref(page, locale)])
  )
}

export async function generateMetadata ({ params }: { params: Params }): Promise<Metadata> {
  const { locale: rawLocale, page } = await params
  const locale = rawLocale as Locale
  const { blog, ui } = getResources(locale)
  return Meta.generate({
    title: ui.blog.pageTitle(blog.title, Number(page)),
    description: blog.description,
    baseURL: baseURL,
    image: ogImageUrl(blog.title),
    path: pageHref(Number(page), locale),
    locale,
    languages: alternatesFor(Number(page))
  })
}

export default async function BlogPaginated ({ params }: { params: Params }) {
  const { locale: rawLocale, page: pageParam } = await params
  const locale = rawLocale as Locale
  const { blog, person, ui } = getResources(locale)
  const page = Number(pageParam)

  if (page === 1) redirect(pageHref(1, locale))
  if (!Number.isInteger(page) || page < 1 || page > getTotalPages(locale)) notFound()

  return (
    <Column maxWidth='s'>
      <PageAlternates alternates={alternatesFor(page)} />
      <Schema
        as='blog'
        locale={locale}
        baseURL={baseURL}
        title={ui.blog.pageTitle(blog.title, page)}
        description={blog.description}
        path={pageHref(page, locale)}
        image={ogImageUrl(blog.title)}
        author={{
          name: person.name,
          url: `${baseURL}${pageHref(1, locale)}`,
          image: `${baseURL}${person.avatar}`
        }}
      />
      <Heading marginBottom='xs' variant='display-strong-m'>
        {blog.title}
      </Heading>
      <Heading as='p' marginBottom='l' variant='body-default-l'>
        {blog.description}
      </Heading>
      <Column fillWidth flex={1}>
        <BlogPage page={page} locale={locale} />
      </Column>
    </Column>
  )
}
