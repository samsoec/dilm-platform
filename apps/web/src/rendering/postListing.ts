import "server-only";

import type {
  PostListingBlock,
  SiteLocale,
  SitePostListing,
} from "@dilm/shared-types";

import { getPostListing, type ReadOptions } from "@/content/client";

import type { RenderContext } from "./types";

type Ref = number | { id: number } | null | undefined;

export type LabelSegment = { text: string; strong: boolean };

export type PostListingState = "initial" | "none" | "search" | "empty";

export type PostListingView = Pick<
  SitePostListing,
  "query" | "featured" | "items" | "page" | "pageCount" | "links"
> & {
  state: PostListingState;
  resultsLabel: string | null;
  resultsSegments: LabelSegment[];
  emptyState: PostListingBlock["emptyState"] | null;
  highlights: PostListingBlock["highlights"];
};

function idOf(ref: Ref): number | null {
  return (typeof ref === "object" ? ref?.id : ref) ?? null;
}

function fillTokens(
  text: string | null | undefined,
  values: Record<string, string>,
): string | null {
  return (
    text?.replace(/\{(count|query)\}/g, (_, name: string) => values[name]!) ??
    null
  );
}

export function labelSegments(
  text: string | null | undefined,
  values: Record<string, string>,
): LabelSegment[] {
  return (text ?? "").split(/(\{(?:count|query)\})/).flatMap((part) => {
    const token = /^\{(count|query)\}$/.exec(part);
    return part === ""
      ? []
      : [{ text: token ? values[token[1]!]! : part, strong: token !== null }];
  });
}

export function postListingView(
  block: PostListingBlock,
  listing: SitePostListing,
  locale: SiteLocale,
): PostListingView {
  const { query, featured, items, page, pageCount, links, total } = listing;
  const state: PostListingState = !query
    ? total > 0
      ? "initial"
      : "none"
    : total > 0
      ? "search"
      : "empty";
  const values = {
    query,
    count: new Intl.NumberFormat(locale).format(total),
  };
  const empty = block.emptyState;
  return {
    state,
    query,
    featured: state === "initial" ? featured : null,
    items,
    page,
    pageCount,
    links,
    resultsLabel:
      state === "search" ? fillTokens(block.resultsLabel, values) : null,
    resultsSegments:
      state === "search" ? labelSegments(block.resultsLabel, values) : [],
    emptyState:
      state === "empty"
        ? { ...empty, title: fillTokens(empty?.title, values) }
        : state === "none"
          ? {
              ...empty,
              title: block.noPostsState?.title,
              description: block.noPostsState?.description,
            }
          : null,
    highlights: block.highlights,
  };
}

function listingCategory(
  block: PostListingBlock,
  { recordType, record }: RenderContext,
): number[] {
  if (block.source === "categories") {
    return (block.categories ?? []).flatMap((ref) => idOf(ref) ?? []);
  }
  if (block.source === "currentCategory" && recordType === "category") {
    return record ? [record.id] : [];
  }
  return [];
}

export async function loadPostListing(
  block: PostListingBlock,
  context: RenderContext,
  options: ReadOptions = {},
): Promise<PostListingView> {
  const listing = await getPostListing(
    {
      tenant: context.tenant,
      locale: context.locale,
      source: block.source,
      category: listingCategory(block, context),
      q: context.query?.q,
      page: context.query?.page,
      pageSize: block.pageSize,
      featured: idOf(block.featured),
    },
    { draft: context.draft, ...options },
  );
  return postListingView(block, listing, context.locale);
}
