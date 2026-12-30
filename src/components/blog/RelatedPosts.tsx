import { Button, Card, Column, Grid, Heading, Text } from '@/once-ui/components'
import { getResources } from '@/app/resources/i18n'
import { getEntries, localizeHref, toPostCard, type Entry } from '@/i18n/content'
import { defaultLocale, type Locale } from '@/i18n/config'
import Post from './Post'

/** Posts that follow the current one in its tag's ring */
const RING_COUNT = 3
const RELATED_COUNT = 4

/** Newest first; the Spanish slug breaks ties so the order never depends on the file system */
function byDateDesc (a: Entry, b: Entry) {
  const diff = new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime()
  return diff !== 0 ? diff : a.sourceSlug.localeCompare(b.sourceSlug)
}

/**
 * Spanish slugs of the related posts. The posts of a tag form a ring sorted newest first:
 * each post links to the next RING_COUNT posts (wrapping around), then to the newest of the tag
 * not already picked, then to the newest posts of other tags. Every post of a tag with
 * RELATED_COUNT or more posts is linked from at least RING_COUNT others.
 * Dates and tags come from the Spanish files, so the result is the same in every locale.
 */
export function selectRelated (current: Pick<Entry, 'sourceSlug' | 'metadata'>, posts: Entry[], count = RELATED_COUNT): string[] {
  const sorted = [...posts].sort(byDateDesc)
  const tag = current.metadata.tag
  const ring = tag ? sorted.filter((post) => post.metadata.tag === tag) : []
  const picked: string[] = []
  const add = (slug: string) => {
    if (slug !== current.sourceSlug && !picked.includes(slug) && picked.length < count) picked.push(slug)
  }

  const index = ring.findIndex((post) => post.sourceSlug === current.sourceSlug)
  if (index >= 0) {
    for (let step = 1; step <= Math.min(RING_COUNT, ring.length - 1); step++) {
      add(ring[(index + step) % ring.length].sourceSlug)
    }
  }
  const before = picked.length
  for (const post of ring) {
    if (picked.length > before) break
    add(post.sourceSlug)
  }
  for (const post of sorted) {
    if (post.metadata.tag !== tag) add(post.sourceSlug)
  }
  return picked
}

/** Posts marked noindex are never suggested */
const indexable = (posts: Entry[]) => posts.filter((post) => !post.metadata.noindex)

function getRelatedPosts (current: Entry, locale: Locale) {
  const localized = new Map(indexable(getEntries('blog', locale)).map((post) => [post.sourceSlug, post]))
  const related = selectRelated(current, indexable(getEntries('blog', defaultLocale)))
    .flatMap((slug) => localized.get(slug) ?? [])
  // A post without a translation in this locale is replaced by the newest one that has one
  if (related.length < RELATED_COUNT) {
    const taken = new Set(related.map((post) => post.sourceSlug))
    for (const slug of selectRelated(current, [...localized.values()], RELATED_COUNT * 2)) {
      if (related.length >= RELATED_COUNT) break
      if (!taken.has(slug)) related.push(localized.get(slug)!)
    }
  }
  return related
}

export function RelatedPosts ({ post, locale }: { post: Entry, locale: Locale }) {
  const related = getRelatedPosts(post, locale)
  const { servicios, ui } = getResources(locale)

  return (
    <Column as='aside' fillWidth gap='24' marginTop='40'>
      {related.length > 0 && (
        <Column fillWidth gap='12'>
          <Heading as='h2' variant='heading-strong-xl'>
            {ui.blog.relatedPosts}
          </Heading>
          <Grid columns='2' mobileColumns='1' fillWidth gap='12'>
            {related.map((relatedPost) => (
              <Post
                key={relatedPost.slug}
                post={toPostCard(relatedPost, locale)}
                thumbnail={false}
                headingAs='h3'
              />
            ))}
          </Grid>
        </Column>
      )}
      <Card direction='column' padding='24' gap='12' radius='l' background='brand-alpha-weak'>
        <Heading as='h2' variant='heading-strong-l' wrap='balance'>
          {ui.blog.needWebsiteTitle}
        </Heading>
        <Text variant='body-default-m' onBackground='neutral-weak'>
          {ui.blog.needWebsiteText}
        </Text>
        <Button href={localizeHref(servicios.path, locale)} variant='secondary' size='s' arrowIcon style={{ width: 'fit-content' }}>
          {ui.common.seeServicesAndPrices}
        </Button>
      </Card>
    </Column>
  )
}
