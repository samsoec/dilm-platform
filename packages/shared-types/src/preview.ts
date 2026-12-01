import type { SiteRouteKind } from "./site-api";

export const PREVIEW_PARAM = "preview";

export const SHARED_PREVIEW_KINDS: readonly SiteRouteKind[] = [
  "shared-page",
  "product",
  "solution",
];

export const LISTING_STATES = ["initial", "search", "none"] as const;
export type ListingState = (typeof LISTING_STATES)[number];

export const LISTING_LABELS: Record<ListingState, string> = {
  initial: "Initial",
  search: "Search",
  none: "No results",
};

export const LISTING_SAMPLE_WORD = "sample";
export const LISTING_NO_MATCH = "no-match";

export function listingQuery(state: ListingState): string | undefined {
  if (state === "search") return LISTING_SAMPLE_WORD;
  if (state === "none") return LISTING_NO_MATCH;
  return undefined;
}
