import type { ArticleHeaderBlock } from "@dilm/shared-types";

import type { Crumb } from "@/components/Breadcrumb";
import { ArticleHeader } from "@/components/sections/ArticleHeader";

import type { BlockProps } from "./types";

function crumbsOf({ breadcrumbs, record }: BlockProps["context"]): Crumb[] {
  if (breadcrumbs.length > 0) return breadcrumbs;
  const own = (record as { breadcrumbs?: unknown } | undefined)?.breadcrumbs;
  if (!Array.isArray(own)) return [];
  return own.flatMap((entry: { label?: string | null; url?: string | null }) =>
    entry.label
      ? [{ label: entry.label, ...(entry.url ? { href: entry.url } : {}) }]
      : [],
  );
}

export function ArticleHeaderSection({
  block,
  context,
}: BlockProps<ArticleHeaderBlock>) {
  return (
    <ArticleHeader
      block={block}
      locale={context.locale}
      crumbs={crumbsOf(context)}
    />
  );
}
