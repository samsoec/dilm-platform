import type { PostListingBlock } from "@dilm/shared-types";

import {
  PostListing,
  type ListingEmpty,
} from "@/components/sections/PostListing";
import {
  buttonHref,
  listingCards,
  listingPageHref,
  listingHighlights,
  type ListingPost,
} from "./listingCards";
import { loadPostListing } from "./postListing";
import type { BlockProps } from "./types";

export async function PostListingSection({
  block,
  context,
}: BlockProps<PostListingBlock>) {
  const view = await loadPostListing(block, context);
  const { locale } = context;
  const links = { ...context.links, ...view.links };
  const highlights = listingHighlights(
    (view.highlights?.items ?? []) as (ListingPost | number)[],
    [context.links, view.links],
    locale,
  );
  const empty = view.emptyState;
  const href =
    empty && (view.state !== "none" || context.recordType === "category")
      ? buttonHref(empty.button, links)
      : null;
  const emptyView: ListingEmpty | null =
    empty && empty.title
      ? {
          title: empty.title,
          description: empty.description ?? "",
          button:
            href && empty.button.label
              ? {
                  label: empty.button.label,
                  href,
                  newTab: Boolean(empty.button.newTab),
                }
              : null,
          buttonStyle: empty.buttonStyle,
        }
      : null;
  const hrefForPage = (page: number) =>
    listingPageHref(context.path, view.query, page);
  return (
    <div
      data-company={context.tenant}
      data-listing-state={view.state}
      className="contents"
    >
      <PostListing
        locale={locale}
        results={view.resultsSegments.length > 0 ? view.resultsSegments : null}
        featured={listingCards(view.featured, links, locale)[0] ?? null}
        items={view.items.flatMap((post) => listingCards(post, links, locale))}
        page={view.page}
        pageCount={view.pageCount}
        hrefForPage={hrefForPage}
        highlights={highlights}
        highlightsLabel={view.highlights?.title ?? ""}
        empty={emptyView}
      />
    </div>
  );
}
