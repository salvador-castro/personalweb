"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "./client";

/** <a> for internal (Spanish) paths written in content files: points to the current language's URL. */
export function LocalLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const { localize } = useI18n();
  return <Link href={localize(href)} {...props} />;
}
