import { Button, Flex } from '@/once-ui/components'
import { getResources } from '@/app/resources/i18n'
import { getEntries, localizeHref } from '@/i18n/content'
import type { Locale } from '@/i18n/config'
import { Posts } from './Posts'

// 1 featured + 2 with thumbnail + 10 in a 2-column grid
export const POSTS_PER_PAGE = 13

export function getTotalPages (locale: Locale) {
  const total = getEntries('blog', locale).length
  return Math.max(1, Math.ceil(total / POSTS_PER_PAGE))
}

export function pageHref (page: number, locale: Locale) {
  const blogPath = localizeHref('/blog', locale)
  return page <= 1 ? blogPath : `${blogPath}/page/${page}`
}

export function BlogPage ({ page, locale }: { page: number, locale: Locale }) {
  const start = (page - 1) * POSTS_PER_PAGE
  const end = start + POSTS_PER_PAGE

  return (
    <>
      <Posts locale={locale} range={[start + 1, start + 1]} thumbnail direction='column' />
      <Posts locale={locale} range={[start + 2, start + 3]} thumbnail />
      <Posts locale={locale} range={[start + 4, end]} columns='2' />
      <BlogPagination page={page} totalPages={getTotalPages(locale)} locale={locale} />
    </>
  )
}

// Every page is linked from every page, so the deepest ones stay one click away
function BlogPagination ({ page, totalPages, locale }: { page: number, totalPages: number, locale: Locale }) {
  if (totalPages <= 1) return null

  const { ui } = getResources(locale)
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <Flex
      as='nav'
      aria-label={ui.pagination.label}
      fillWidth
      horizontal='center'
      vertical='center'
      gap='8'
      wrap
      marginBottom='40'
    >
      {page > 1 && (
        <Button
          data-border='rounded'
          href={pageHref(page - 1, locale)}
          variant='tertiary'
          size='s'
          prefixIcon='chevronLeft'
          aria-label={ui.pagination.previousAria}
        >
          {ui.pagination.previous}
        </Button>
      )}
      {pages.map((n) => (
        <Button
          key={n}
          data-border='rounded'
          href={pageHref(n, locale)}
          variant={n === page ? 'primary' : 'tertiary'}
          size='s'
          aria-label={ui.pagination.pageAria(n)}
          aria-current={n === page ? 'page' : undefined}
        >
          {n}
        </Button>
      ))}
      {page < totalPages && (
        <Button
          data-border='rounded'
          href={pageHref(page + 1, locale)}
          variant='tertiary'
          size='s'
          suffixIcon='chevronRight'
          aria-label={ui.pagination.nextAria}
        >
          {ui.pagination.next}
        </Button>
      )}
    </Flex>
  )
}
