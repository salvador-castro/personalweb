import { Grid } from '@/once-ui/components';
import { getSortedEntries, toPostCard } from '@/i18n/content';
import type { Locale } from '@/i18n/config';
import Post from './Post';

interface PostsProps {
    locale: Locale;
    range?: [number] | [number, number];
    columns?: '1' | '2' | '3';
    thumbnail?: boolean;
    direction?: 'row' | 'column';
}

export function Posts({
    locale,
    range,
    columns = '1',
    thumbnail = false,
    direction
}: PostsProps) {
    const sortedBlogs = getSortedEntries('blog', locale);

    const displayedBlogs = range
        ? sortedBlogs.slice(
              range[0] - 1,
              range.length === 2 ? range[1] : sortedBlogs.length
          )
        : sortedBlogs;

    return (
        <>
            {displayedBlogs.length > 0 && (
                <Grid
                    columns={columns} mobileColumns="1"
                    fillWidth marginBottom="40" gap="12">
                    {displayedBlogs.map((post, index) => (
                        <Post
                            key={post.slug}
                            priority={index === 0}
                            // Only what the card shows: the body stays out of the RSC payload
                            post={toPostCard(post, locale)}
                            thumbnail={thumbnail}
                            direction={direction}
                        />
                    ))}
                </Grid>
            )}
        </>
    );
}
