import {
  siteLinkKey,
  type PostListingBlock,
  type SiteMedia,
  type SitePostListing,
} from "@dilm/shared-types";

import type {
  ListingCard,
  ListingHighlight,
} from "@/components/sections/PostListing";
import { formatDate } from "@/i18n";
import type { Locale } from "@/tenant/locales";

export type ListingPost = SitePostListing["items"][number];
type Ref = number | { id: number } | null | undefined;
type Button = PostListingBlock["emptyState"]["button"];

function postOf(
  entry: ListingPost | number | null | undefined,
): ListingPost | null {
  return typeof entry === "object" && entry !== null ? entry : null;
}

function dateOf(post: ListingPost, locale: Locale): string {
  const stamp = post.publishedAt ? new Date(post.publishedAt) : null;
  return stamp === null || Number.isNaN(stamp.getTime())
    ? ""
    : formatDate(locale, stamp, { dateStyle: "medium", timeZone: "UTC" });
}

export function categoryName(category: unknown): string {
  return typeof category === "object" && category !== null
    ? ((category as { name?: string | null }).name ?? "")
    : "";
}

function categoryOf(post: ListingPost): string {
  return categoryName(post.primaryCategory);
}

function hrefOf(
  post: ListingPost,
  ...maps: Record<string, string>[]
): string | null {
  const key = siteLinkKey("posts", post.id);
  return maps.map((links) => links[key]).find(Boolean) ?? null;
}

export function listingCards(
  post: ListingPost | null,
  links: Record<string, string>,
  locale: Locale,
): ListingCard[] {
  const href = post ? hrefOf(post, links) : null;
  if (!post || !href) return [];
  const cover = post.coverImage;
  return [
    {
      href,
      photo:
        typeof cover === "object" && cover !== null
          ? (cover as SiteMedia)
          : null,
      category: categoryOf(post),
      title: post.title,
      description: post.excerpt ?? "",
      date: dateOf(post, locale),
    },
  ];
}

export function buttonHref(
  button: Button,
  links: Record<string, string>,
): string | null {
  if (button.type === "external") {
    return /^https?:\/\//i.test(button.externalUrl ?? "")
      ? button.externalUrl!
      : null;
  }
  if (button.type === "internal") {
    return /^\/(?!\/)/.test(button.internalPath ?? "")
      ? button.internalPath!
      : null;
  }
  const reference = button.reference;
  const target = reference?.value as Ref;
  const id = typeof target === "object" ? target?.id : target;
  return reference && id !== undefined && id !== null
    ? (links[siteLinkKey(reference.relationTo, id)] ?? null)
    : null;
}

export function listingHighlights(
  entries: (ListingPost | number)[],
  links: Record<string, string>[],
  locale: Locale,
): ListingHighlight[] {
  return entries.flatMap((entry) => {
    const post = postOf(entry);
    const href = post ? hrefOf(post, ...links) : null;
    return post && href
      ? [
          {
            href,
            category: categoryOf(post),
            title: post.title,
            date: dateOf(post, locale),
          },
        ]
      : [];
  });
}

export function listingPageHref(
  path: string,
  query: string,
  page: number,
): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
