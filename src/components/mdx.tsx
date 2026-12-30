// /Users/salvacastro/Desktop/proyectsREACT/personalweb/src/components/mdx.tsx

import { MDXRemote, MDXRemoteProps } from 'next-mdx-remote/rsc'
import React, { ReactNode } from 'react'
import dynamic from 'next/dynamic'
import remarkGfm from 'remark-gfm'
import { getPublishedBlogSlugs, localImageExists } from '@/app/utils/utils'
import { localizeHref } from '@/i18n/content'
import { defaultLocale, type Locale } from '@/i18n/config'
import { getResources } from '@/app/resources/i18n'

import {
  Column,
  Heading,
  HeadingLink,
  SmartImage,
  SmartLink,
  Text,
  InlineCode
} from '@/once-ui/components'
import { CodeBlock } from '@/once-ui/modules/code/CodeBlock'
import { TextProps } from '@/once-ui/interfaces'
import { SmartImageProps } from '@/once-ui/components/SmartImage'

// 👇 Import normal, ya que ShareIcons ahora es Server Component
import ShareIcons from '@/components/ShareIcons'

type CustomLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
}

// Matches /blog/<slug> with an optional trailing slash, ?query or #anchor (not /blog/tag/... or /blog/page/...)
const BLOG_POST_HREF = /^\/blog\/([^/?#]+)\/?(?:[?#].*)?$/
const BLOG_RESERVED_SEGMENTS = new Set(['tag', 'page'])

function getUnpublishedBlogSlug (href: string): string | null {
  const match = href.match(BLOG_POST_HREF)
  if (!match) return null

  let slug = match[1]
  try {
    slug = decodeURIComponent(slug)
  } catch {
    // Keep the raw segment if it isn't valid URI encoding
  }

  if (BLOG_RESERVED_SEGMENTS.has(slug)) return null
  return getPublishedBlogSlugs().has(slug) ? null : slug
}

function CustomLink ({ href, children, locale = defaultLocale, ...props }: CustomLinkProps & { locale?: Locale }) {
  // Links to posts that aren't published yet render as plain text and activate once the post exists
  const unpublishedSlug = getUnpublishedBlogSlug(href)
  if (unpublishedSlug) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[mdx] link to unpublished post: ${unpublishedSlug}`)
    }
    return <>{children}</>
  }

  if (href.startsWith('/')) {
    // Content links use Spanish paths: point them to this language's version (or the original)
    return (
      <SmartLink href={localizeHref(href, locale)} {...props}>
        {children}
      </SmartLink>
    )
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }

  return (
    <a href={href} target='_blank' rel='noopener noreferrer' {...props}>
      {children}
    </a>
  )
}

function createImage ({
  alt,
  src,
  ...props
}: SmartImageProps & { src: string }) {
  if (!src) {
    console.error("SmartImage requires a valid 'src' property.")
    return null
  }

  // Missing local files are reported by getPosts; skip them instead of rendering a broken image
  if (!localImageExists(src)) {
    return null
  }

  return (
    <SmartImage
      marginTop='8'
      marginBottom='16'
      enlarge
      radius='m'
      aspectRatio='16 / 9'
      border='neutral-alpha-medium'
      sizes='(max-width: 960px) 100vw, 960px'
      alt={alt}
      src={src}
      {...props}
    />
  )
}

/** Ids before accents were folded ("¿Qué es?" gave "qu-es"): kept as data-legacy-id for old shared links */
function legacySlugify (str: string): string {
  return str
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w\-]+/g, '') // Remove all non-word characters except for -
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
}

/** Heading id: accents folded to plain letters ("¿Qué es?" gives "que-es") */
function slugify (str: string): string {
  return legacySlugify(str.normalize('NFD').replace(/\p{M}/gu, ''))
}

type HeadingIds = (text: string) => { id: string, legacyId?: string }

/**
 * Unique heading ids for one document: repeated headings get -2, -3...
 * Created on every render, so the count is never shared between pages or requests.
 */
function createHeadingIds (): HeadingIds {
  const used = new Set<string>()
  return (text) => {
    const base = slugify(text) || 'seccion'
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    const legacy = legacySlugify(text)
    return { id, legacyId: legacy && legacy !== id ? legacy : undefined }
  }
}

// Extraer texto plano desde children (puede ser string, array, elementos, etc.)
function getTextFromChildren (children: ReactNode): string {
  return React.Children.toArray(children)
    .map(child => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child)
      }
      if (React.isValidElement<{ children?: ReactNode }>(child) && child.props?.children) {
        return getTextFromChildren(child.props.children)
      }
      return ''
    })
    .join(' ')
    .trim()
}

function createHeading (as: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', headingIds: HeadingIds) {
  const CustomHeading = ({ children, ...props }: TextProps<typeof as>) => {
    const { id, legacyId } = headingIds(getTextFromChildren(children) || '')

    return (
      <HeadingLink
        style={{
          marginTop: 'var(--static-space-24)',
          marginBottom: 'var(--static-space-12)'
        }}
        as={as}
        id={id}
        legacyId={legacyId}
        {...props}
      >
        {children}
      </HeadingLink>
    )
  }

  CustomHeading.displayName = `${as}`

  return CustomHeading
}

// Highlighted answer box for the top of a post (prices, dates): plain server HTML, readable by crawlers
function Callout ({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Column
      as='aside'
      fillWidth
      gap='8'
      padding='20'
      radius='l'
      marginTop='8'
      marginBottom='16'
      background='brand-alpha-weak'
      border='brand-alpha-medium'
    >
      {title && (
        <Text as='p' variant='heading-strong-m'>
          {title}
        </Text>
      )}
      <Column gap='4'>{children}</Column>
    </Column>
  )
}

function createParagraph ({ children }: TextProps) {
  return (
    <Text
      style={{ lineHeight: '175%' }}
      variant='body-default-m'
      onBackground='neutral-medium'
      marginTop='8'
      marginBottom='12'
    >
      {children}
    </Text>
  )
}

function createInlineCode ({ children }: { children: ReactNode }) {
  return <InlineCode>{children}</InlineCode>
}

function createCodeBlock (props: any) {
  // For pre tags that contain code blocks
  if (
    props.children &&
    props.children.props &&
    props.children.props.className
  ) {
    const { className, children } = props.children.props

    // Extract language from className (format: language-xxx)
    const language = className.replace('language-', '')
    const label = language.charAt(0).toUpperCase() + language.slice(1)

    return (
      <CodeBlock
        marginTop='8'
        marginBottom='16'
        codeInstances={[
          {
            code: children,
            language,
            label
          }
        ]}
        copyButton={true}
      />
    )
  }

  // Fallback for other pre tags or empty code blocks
  return <pre {...props} />
}

const components = {
  p: createParagraph as any,
  img: createImage as any,
  a: CustomLink as any,
  code: createInlineCode as any,
  pre: createCodeBlock as any,
  Heading,
  Text,
  CodeBlock,
  InlineCode,
  ShareIcons, // 👈 ahora sí, server-safe
  Callout,
  Button: dynamic(() => import('@/once-ui/components').then(mod => mod.Button)),
  Card: dynamic(() => import('@/once-ui/components').then(mod => mod.Card)),
  Grid: dynamic(() => import('@/once-ui/components').then(mod => mod.Grid)),
  Row: dynamic(() => import('@/once-ui/components').then(mod => mod.Row)),
  Column: dynamic(() => import('@/once-ui/components').then(mod => mod.Column)),
  Icon: dynamic(() => import('@/once-ui/components').then(mod => mod.Icon)),
  SmartImage: dynamic(() =>
    import('@/once-ui/components').then(mod => mod.SmartImage)
  ),
  SmartLink: dynamic(() =>
    import('@/once-ui/components').then(mod => mod.SmartLink)
  )
}

type CustomMDXProps = MDXRemoteProps & {
  components?: typeof components
  /** Fallback alt for body images without a descriptive one (usually the post title) */
  imageAlt?: string
  /** The first body image is the page hero: load it eagerly. False when the page has its own hero */
  prioritizeFirstImage?: boolean
  /** Language of the content: internal links are rewritten to it */
  locale?: Locale
}

// "![](...)" or "![imagen](...)" say nothing to screen readers or image search
const GENERIC_ALT = /^\s*(imagen|image|img|foto|captura)?\s*\d*\s*$/i

export function CustomMDX ({ imageAlt, prioritizeFirstImage = true, locale = defaultLocale, ...props }: CustomMDXProps) {
  const { ui } = getResources(locale)
  // Body images render in document order on the server: the first one is the hero (LCP), loaded
  // eagerly with priority; the rest stay lazy (next/image default)
  let imageIndex = 0
  // Heading ids are deduplicated per document, so the generator lives in this render
  const headingIds = createHeadingIds()
  const headings = {
    // The page title is the only h1: '#' inside a post renders as h2
    h1: createHeading('h2', headingIds) as any,
    h2: createHeading('h2', headingIds) as any,
    h3: createHeading('h3', headingIds) as any,
    h4: createHeading('h4', headingIds) as any,
    h5: createHeading('h5', headingIds) as any,
    h6: createHeading('h6', headingIds) as any
  }
  const img = ({ alt, ...imageProps }: SmartImageProps & { src: string }) => {
    const index = imageIndex++
    const descriptiveAlt =
      alt && !GENERIC_ALT.test(alt)
        ? alt
        : imageAlt
          ? index === 0 ? imageAlt : ui.blog.imageAlt(imageAlt, index + 1)
          : alt
    return createImage({ ...imageProps, alt: descriptiveAlt, priority: prioritizeFirstImage && index === 0 })
  }

  return (
    <MDXRemote
      {...props}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
        },
      }}
      components={{
        ...components,
        ...headings,
        ...(props.components || {}),
        img: img as any,
        a: ((linkProps: CustomLinkProps) => <CustomLink {...linkProps} locale={locale} />) as any
      }}
    />
  )
}