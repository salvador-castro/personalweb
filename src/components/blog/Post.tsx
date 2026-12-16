'use client';

import Link from 'next/link';
import { Column, Flex, Heading, SmartImage, SmartLink, Tag, Text } from '@/once-ui/components';
import styles from './Posts.module.scss';
import { formatDate } from '@/app/utils/formatDate';
import { useI18n } from '@/i18n/client';
import type { PostCard } from '@/i18n/content';

interface PostProps {
    post: PostCard;
    thumbnail: boolean;
    direction?: "row" | "column";
    headingAs?: "h2" | "h3";
    /** Only the first card above the fold should load eagerly */
    priority?: boolean;
}

// The post link stretches over the whole card; the tag link is a sibling on top of it (no nested <a>)
export default function Post({ post, thumbnail, direction, headingAs = "h2", priority = false }: PostProps) {
    const { locale, ui } = useI18n();
    return (
        <Flex
            position="relative"
            transition="micro-medium"
            direction={direction}
            radius="l"
            className={styles.hover}
            mobileDirection="column"
            fillWidth>
            {post.metadata.image && thumbnail && (
                <SmartImage
                    priority={priority}
                    className={styles.image}
                    sizes="(max-width: 768px) 100vw, 640px"
                    border="neutral-alpha-weak"
                    cursor="interactive"
                    radius="l"
                    src={post.metadata.image}
                    // The generated OG fallback (/og?title=...) is already an optimized PNG
                    unoptimized={post.metadata.image.startsWith('/og')}
                    alt={ui.blog.coverAlt(post.metadata.title)}
                    aspectRatio="16 / 9"
                />
            )}
            {/* Flex defaults to position: relative; static here so the title link's ::after
                covers the whole card (image included), not just this column */}
            <Column
                position="static"
                fillWidth gap="4"
                padding="24"
                vertical="center">
                <Heading
                    as={headingAs}
                    variant="heading-strong-l"
                    wrap="balance">
                    <SmartLink
                        unstyled
                        className={styles.stretchedLink}
                        href={post.href}>
                        {post.metadata.title}
                    </SmartLink>
                </Heading>
                <Text
                    variant="label-default-s"
                    onBackground="neutral-weak">
                    {formatDate(post.metadata.publishedAt, false, locale)}
                </Text>
                {post.tagName && post.tagHref && (
                    <Link
                        className={styles.tagLink}
                        href={post.tagHref}>
                        <Tag
                            className="mt-12"
                            label={post.tagName}
                            variant="neutral" />
                    </Link>
                )}
            </Column>
        </Flex>
    );
}
