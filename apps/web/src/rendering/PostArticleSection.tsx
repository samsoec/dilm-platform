import type { PostArticleBlock, SiteMedia } from "@dilm/shared-types";

import {
  PostArticle,
  type PostNeighbour,
} from "@/components/sections/PostArticle";

import { listingHighlights, type ListingPost } from "./listingCards";
import type { BlockProps } from "./types";

export function PostArticleSection({
  block,
  context,
}: BlockProps<PostArticleBlock>) {
  if (context.recordType !== "post") return null;
  const { locale, links } = context;
  const post = context.record as
    { body?: unknown; coverImage?: unknown } | undefined;
  const cover = post?.coverImage;
  const neighbour = (
    entry: ListingPost | null | undefined,
    label: string | null | undefined,
  ): PostNeighbour | null => {
    const [item] = listingHighlights(entry ? [entry] : [], [links], locale);
    return item ? { ...item, label: label ?? "" } : null;
  };
  return (
    <PostArticle
      locale={locale}
      cover={
        typeof cover === "object" && cover !== null
          ? (cover as SiteMedia)
          : null
      }
      body={post?.body}
      highlightsTitle={block.highlights?.title ?? ""}
      highlights={listingHighlights(
        (block.highlights?.items ?? []) as (ListingPost | number)[],
        [links],
        locale,
      )}
      previous={neighbour(
        context.neighbours?.previous as ListingPost | null | undefined,
        block.previousLabel,
      )}
      next={neighbour(
        context.neighbours?.next as ListingPost | null | undefined,
        block.nextLabel,
      )}
    />
  );
}
