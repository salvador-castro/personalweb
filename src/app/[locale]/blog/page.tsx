import { Column, Heading } from '@/once-ui/components'
import { Mailchimp } from '@/components'
import { BlogPage } from '@/components/blog/BlogPagination'
import { BlogFilters } from '@/components/blog/BlogFilters'
import { baseURL } from '@/app/resources'
import { getResources } from '@/app/resources/i18n'
import { ogImageUrl } from '@/app/utils/url'
import { Meta, Schema } from '@/once-ui/modules'
import { PageAlternates } from '@/i18n/client'
import { getEntries, pageAlternates, toPostCard } from '@/i18n/content'
import { resolveLocale, type LocaleParams } from '@/i18n/server'

export async function generateMetadata ({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { blog } = getResources(locale)
  const alternates = pageAlternates(blog.path)
  return Meta.generate({
    title: blog.metaTitle,
    description: blog.description,
    baseURL: baseURL,
    image: ogImageUrl(blog.title),
    path: alternates[locale],
    locale,
    languages: alternates
  })
}

export default async function Blog ({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { blog, person, newsletter } = getResources(locale)
  const alternates = pageAlternates(blog.path)
  const posts = getEntries('blog', locale).map((post) => toPostCard(post, locale))

  return (
    <Column maxWidth='s'>
      <PageAlternates alternates={alternates} />
      <Schema
        as='blog'
        locale={locale}
        baseURL={baseURL}
        title={blog.title}
        description={blog.description}
        path={alternates[locale]}
        image={ogImageUrl(blog.title)}
        author={{
          name: person.name,
          url: `${baseURL}${alternates[locale]}`,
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
        <BlogFilters posts={posts}>
          <BlogPage page={1} locale={locale} />
        </BlogFilters>
      </Column>
      {newsletter.display && <Mailchimp newsletter={newsletter} />}
    </Column>
  )
}
