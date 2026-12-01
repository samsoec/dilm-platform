import type { RecordContext } from "./detail-templates";

export const POST_LISTING_SOURCES = [
  "all",
  "currentCategory",
  "categories",
] as const;

export type PostListingSource = (typeof POST_LISTING_SOURCES)[number];

export const POST_LISTING_SOURCE_LABELS: Record<PostListingSource, string> = {
  all: "All posts",
  currentCategory: "This category",
  categories: "Chosen categories",
};

export const DEFAULT_POST_PAGE_SIZE = 10;

export const MAX_POST_PAGE_SIZE = 50;

export const CURRENT_CATEGORY_WARNING =
  '"This category" is for the Category template.';

export const MAX_SEARCH_QUERY_LENGTH = 200;

export function searchQuery(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_SEARCH_QUERY_LENGTH)
    .trim();
}

export function listingPage(value: unknown): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export type PostListingParamsInput = {
  source: PostListingSource;
  category?: number | readonly number[] | null;
  q?: string | null;
  page?: string | number | null;
  pageSize?: number | null;
  featured?: number | null;
};

export function postListingParams({
  source,
  category,
  q,
  page,
  pageSize,
  featured,
}: PostListingParamsInput): Record<string, string> {
  const categories =
    source === "all" || category === null || category === undefined
      ? []
      : [category].flat();
  const query = searchQuery(q);
  const wanted = listingPage(page);
  return {
    source,
    ...(categories.length ? { category: categories.join(",") } : {}),
    pageSize: String(pageSize ?? DEFAULT_POST_PAGE_SIZE),
    ...(featured ? { featured: String(featured) } : {}),
    ...(query ? { q: query } : {}),
    ...(wanted > 1 ? { page: String(wanted) } : {}),
  };
}

type Count = number | null | undefined;

const countOf = (value: unknown): number =>
  Array.isArray(value) ? value.length : 0;

function counted(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function publicationHeroSummary(block: {
  categories?: unknown;
}): string {
  return `Search · ${counted(countOf(block.categories), "tab", "tabs")}`;
}

export function postListingSummary(block: {
  source?: string | null;
  categories?: unknown;
  pageSize?: Count;
}): string {
  const source: PostListingSource = POST_LISTING_SOURCES.includes(
    block.source as PostListingSource,
  )
    ? (block.source as PostListingSource)
    : "all";
  const label =
    source === "categories"
      ? counted(countOf(block.categories), "category", "categories")
      : POST_LISTING_SOURCE_LABELS[source];
  return `${label} · ${block.pageSize ?? DEFAULT_POST_PAGE_SIZE} per page`;
}

export type PostListingWarning = {
  index: number;
  message: string;
};

export function postListingWarnings(
  layout: unknown,
  context?: RecordContext | null,
): PostListingWarning[] {
  if (!Array.isArray(layout) || context?.recordType === "category") return [];
  return layout.flatMap((block, index) =>
    block?.blockType === "postListing" && block.source === "currentCategory"
      ? [{ index, message: CURRENT_CATEGORY_WARNING }]
      : [],
  );
}
