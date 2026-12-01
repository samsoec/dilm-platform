import type { Payload } from "payload";

import {
  DEFAULT_POST_PAGE_SIZE,
  MAX_POST_PAGE_SIZE,
  POST_LISTING_SOURCES,
  listingPage,
  searchQuery,
  type PostListingSource,
  type SitePostListing,
  type SiteScope,
} from "@dilm/shared-types";

import { publishedCards } from "./siteRoute";
import { clampLimit } from "./recordCards";
import { parseSiteScope, siteError, siteOk } from "./siteApi";
import { listPosts, type PostSelection } from "./siteLists";

const ID = /^[1-9]\d{0,8}$/;

const MAX_CATEGORIES = 100;

export async function readSitePosts(
  payload: Payload,
  scope: SiteScope,
  selection: PostSelection,
): Promise<SitePostListing> {
  const { request, links } = publishedCards(payload, scope);
  const found = await listPosts(request, selection);
  return {
    ...scope,
    query: selection.q,
    ...(found as Pick<
      SitePostListing,
      "featured" | "items" | "total" | "page" | "pageCount"
    >),
    links,
  };
}

function parseSelection(params: URLSearchParams): PostSelection | Response {
  const source = params.get("source") as PostListingSource;
  if (!POST_LISTING_SOURCES.includes(source)) {
    return siteError("bad-request", "source is required and must be known.");
  }
  const categories = params.get("category")?.split(",") ?? [];
  if (
    categories.length > MAX_CATEGORIES ||
    !categories.every((id) => ID.test(id))
  ) {
    return siteError("bad-request", "category must list category ids.");
  }
  const featured = params.get("featured");
  if (featured !== null && !ID.test(featured)) {
    return siteError("bad-request", "featured must be a post id.");
  }
  const size = Number(params.get("pageSize") ?? DEFAULT_POST_PAGE_SIZE);
  return {
    source,
    categories: categories.map(Number),
    q: searchQuery(params.get("q")),
    page: listingPage(params.get("page")),
    pageSize: Number.isInteger(size)
      ? clampLimit(size, MAX_POST_PAGE_SIZE)
      : DEFAULT_POST_PAGE_SIZE,
    featured: featured === null ? null : Number(featured),
  };
}

export async function handleSitePosts(
  request: Request,
  connect: () => Promise<Payload>,
): Promise<Response> {
  const url = new URL(request.url);
  const scope = parseSiteScope(url);
  if (scope instanceof Response) return scope;
  const selection = parseSelection(url.searchParams);
  if (selection instanceof Response) return selection;
  try {
    return siteOk(await readSitePosts(await connect(), scope, selection));
  } catch (error) {
    console.error("The site posts read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}
