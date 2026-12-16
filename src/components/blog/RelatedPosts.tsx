import { Button, Card, Column, Grid, Heading, Text } from '@/once-ui/components'
import { getResources } from '@/app/resources/i18n'
import { getSortedEntries, localizeHref, toPostCard, type Entry } from '@/i18n/content'
import type { Locale } from '@/i18n/config'
import Post from './Post'

const RELATED_COUNT = 4

/** Posts with the same tag, topped up with the most recent ones; never includes the current post. */
function getRelatedPosts (current: Entry, locale: Locale) {
  const others = getSortedEntries('blog', locale).filter((post) => post.sourceSlug !== current.sourceSlug)
  const sameTag = others.filter((post) => current.metadata.tag && post.metadata.tag === current.metadata.tag)
  const recent = others.filter((post) => !sameTag.includes(post))
  return [...sameTag, ...recent].slice(0, RELATED_COUNT)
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
