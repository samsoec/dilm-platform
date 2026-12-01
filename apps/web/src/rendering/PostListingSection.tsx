import type { PostListingBlock } from "@dilm/shared-types";

import { loadPostListing } from "./postListing";
import type { BlockProps } from "./types";

export async function PostListingSection({
  block,
  context,
}: BlockProps<PostListingBlock>) {
  const view = await loadPostListing(block, context);
  return (
    <section
      data-block={block.blockType}
      data-company={context.tenant}
      data-listing-state={view.state}
    >
      {block.blockType}
      {view.resultsLabel ? <p>{view.resultsLabel}</p> : null}
      {view.emptyState?.title ? <p>{view.emptyState.title}</p> : null}
    </section>
  );
}
