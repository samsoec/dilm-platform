import type { ArticleHeaderBlock, RecordHeroBlock } from "@dilm/shared-types";

import type { Crumb } from "@/components/Breadcrumb";
import { ArticleHeader } from "@/components/sections/ArticleHeader";

import { categoryName } from "./listingCards";
import type { BlockProps } from "./types";

type PostRecord = {
  title?: string | null;
  excerpt?: string | null;
  publishedAt?: string | null;
  primaryCategory?: unknown;
};

function plainRoot(
  text: string,
): NonNullable<ArticleHeaderBlock["heading"]["title"]> {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: [
        {
          type: "paragraph",
          version: 1,
          children: [{ type: "text", version: 1, text, format: 0 }],
        },
      ],
    },
  };
}

export function RecordHeroSection({
  block,
  context,
}: BlockProps<RecordHeroBlock>) {
  if (context.recordType !== "post") return null;
  const post = (context.record ?? {}) as PostRecord;
  const { locale, publicationPage, breadcrumbs } = context;
  const last =
    block.currentLabel ||
    breadcrumbs[breadcrumbs.length - 1]?.label ||
    post.title ||
    "";
  const crumbs: Crumb[] = [
    ...(publicationPage ? [publicationPage] : []),
    ...(last ? [{ label: last }] : []),
  ];
  const stamp = post.publishedAt ? new Date(post.publishedAt) : null;
  const header: ArticleHeaderBlock = {
    blockType: "articleHeader",
    heading: {
      align: "left",
      description: post.excerpt ?? null,
      title: post.title ? plainRoot(post.title) : null,
    },
    metaLabel: categoryName(post.primaryCategory),
    lastUpdated:
      stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : "",
  };
  return <ArticleHeader block={header} locale={locale} crumbs={crumbs} />;
}
