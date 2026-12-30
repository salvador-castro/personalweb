"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import { Button, Column, Flex, Grid, Input, Text } from "@/once-ui/components";
import Post from "./Post";
import styles from "./Posts.module.scss";
import { useI18n } from "@/i18n/client";
import type { PostCard } from "@/i18n/content";

/** Only what the filter and a card without thumbnail need: every post ends up in the client payload */
export interface FilterablePost {
  href: string;
  title: string;
  publishedAt: string;
  /** Spanish tag name, the filter value (see FilterTag) */
  tag?: string;
}

/** Tags are sent once instead of repeating their label and link on every post */
export interface FilterTag {
  value: string;
  label: string;
  href: string;
}

interface BlogFiltersProps {
  posts: FilterablePost[];
  tags: FilterTag[];
  children: ReactNode;
}

function toCard(post: FilterablePost, tags: Map<string, FilterTag>): PostCard {
  const tag = post.tag ? tags.get(post.tag) : undefined;
  return {
    slug: post.href,
    href: post.href,
    metadata: { title: post.title, publishedAt: post.publishedAt, tag: post.tag },
    ...(tag && { tagName: tag.label, tagHref: tag.href }),
  };
}

// Case- and accent-insensitive comparison
const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function BlogFilters({ posts, tags: tagList, children }: BlogFiltersProps) {
  const { locale, ui } = useI18n();
  const monthLabel = (yearMonth: string) => {
    const [year, month] = yearMonth.split("-");
    return `${ui.filters.months[Number(month) - 1]} ${year}`;
  };
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [month, setMonth] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [open, setOpen] = useState(false);

  // The tag filter keeps the Spanish name as its value (shared URLs work in every language)
  const tagsByValue = useMemo(() => new Map(tagList.map((t) => [t.value, t])), [tagList]);
  const tags = useMemo(
    () => tagList.map((t) => [t.value, t.label] as const).sort((a, b) => a[1].localeCompare(b[1], locale)),
    [tagList, locale],
  );

  const months = useMemo(
    () =>
      [...new Set(posts.map((post) => post.publishedAt.slice(0, 7)))].sort().reverse(),
    [posts],
  );

  // Restore filters from the URL so filtered views can be shared
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    setTag(params.get("tag") ?? "");
    setMonth(params.get("fecha") ?? "");
    // Show the panel when arriving with a shared filtered URL
    setOpen(params.has("q") || params.has("tag") || params.has("fecha"));
    setInitialized(true);
  }, []);

  useEffect(() => {
    // Don't overwrite the URL before its params have been read
    if (!initialized) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (tag) params.set("tag", tag);
    if (month) params.set("fecha", month);
    const search = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}`);
  }, [query, tag, month, initialized]);

  const isFiltering = Boolean(query.trim() || tag || month);

  const filteredPosts = useMemo(() => {
    if (!isFiltering) return [];
    const q = normalize(query);
    return posts
      .filter((post) => !q || normalize(post.title).includes(q))
      .filter((post) => !tag || post.tag === tag)
      .filter((post) => !month || post.publishedAt.startsWith(month))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [posts, query, tag, month, isFiltering]);

  const clearFilters = () => {
    setQuery("");
    setTag("");
    setMonth("");
  };

  const toggleFilters = () => {
    if (open) clearFilters();
    setOpen(!open);
  };

  return (
    <>
      <Flex fillWidth horizontal="end" marginBottom={open ? "12" : "24"}>
        <Button
          type="button"
          data-border="rounded"
          variant="secondary"
          size="s"
          suffixIcon={open ? "chevronUp" : "chevronDown"}
          aria-expanded={open}
          aria-controls="blog-filters"
          onClick={toggleFilters}
        >
          {open ? ui.filters.hide : ui.filters.show}
        </Button>
      </Flex>
      {open && (
        <Column as="form" id="blog-filters" role="search" fillWidth gap="12" marginBottom="40" onSubmit={(e) => e.preventDefault()}>
          <Input
            id="blog-search"
            label={ui.filters.search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Flex fillWidth gap="12" mobileDirection="column">
            <select
              aria-label={ui.filters.byTag}
              className={styles.select}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            >
              <option value="">{ui.filters.allTags}</option>
              {tags.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label={ui.filters.byDate}
              className={styles.select}
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              <option value="">{ui.filters.allDates}</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </Flex>
          {isFiltering && (
            <Flex fillWidth horizontal="space-between" vertical="center" gap="12">
              <Text variant="body-default-s" onBackground="neutral-weak" aria-live="polite">
                {ui.filters.found(filteredPosts.length)}
              </Text>
              <Button
                type="button"
                data-border="rounded"
                variant="tertiary"
                size="s"
                prefixIcon="close"
                onClick={clearFilters}
              >
                {ui.filters.clear}
              </Button>
            </Flex>
          )}
        </Column>
      )}

      {!isFiltering ? (
        children
      ) : filteredPosts.length > 0 ? (
        <Grid columns="2" mobileColumns="1" fillWidth marginBottom="40" gap="12">
          {filteredPosts.map((post) => (
            <Post key={post.href} post={toCard(post, tagsByValue)} thumbnail={false} />
          ))}
        </Grid>
      ) : (
        <Column fillWidth horizontal="center" paddingY="40" marginBottom="40">
          <Text variant="body-default-m" onBackground="neutral-weak">
            {ui.filters.noResults}
          </Text>
        </Column>
      )}
    </>
  );
}
