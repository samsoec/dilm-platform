import type { PostListingBlock } from "@dilm/shared-types";

import {
  PostListing,
  type ListingCard,
  type ListingEmpty,
  type ListingResults,
} from "@/components/sections/PostListing";
import { listings, routes } from "@/content/fixtures/duniakimia.en";
import {
  listingCards,
  listingHighlights,
  type ListingPost,
} from "@/rendering/listingCards";

import type { GalleryEntry } from "./registry";

const route = routes.find((candidate) => candidate.path === "/publication");
const block = (route?.layout as { blockType: string }[] | undefined)?.find(
  (candidate) => candidate.blockType === "postListing",
) as unknown as PostListingBlock | undefined;
const listing = listings.find(({ request }) => !/[&?](q|page)=/.test(request))
  ?.answer as unknown as {
  featured: ListingPost;
  items: ListingPost[];
  links: Record<string, string>;
};
if (!block || !listing) throw new Error("no postListing on /publication");

const links = {
  ...(route as unknown as { context: { links: Record<string, string> } })
    .context.links,
  ...listing.links,
};

const oldestFirst = [...listing.items].reverse();

const NEWS = "News & Updates";

const unsized = (post: ListingPost): ListingPost =>
  typeof post.coverImage === "object" && post.coverImage !== null
    ? { ...post, coverImage: { ...post.coverImage, sizes: undefined } }
    : post;

const cards = (posts: ListingPost[]): ListingCard[] =>
  posts.flatMap((post) => listingCards(unsized(post), links, "en"));

const [featured] = cards([listing.featured]).map((card) => ({
  ...card,
  category: NEWS,
}));

const highlights = listingHighlights(
  (block.highlights?.items ?? []) as ListingPost[],
  [links],
  "en",
).map((item) => ({ ...item, category: NEWS, date: "Mar 12, 2026" }));

const results: ListingResults = [
  { text: "Showing ", strong: false },
  { text: "1.283", strong: true },
  { text: " results for ", strong: false },
  { text: "“Company”", strong: true },
];

const empty: ListingEmpty = {
  title: "No Results Found for “Company”",
  description:
    "We couldn't find any publications matching your search.\nTry different keywords or explore our latest articles.",
  button: {
    label: "View All Publications",
    href: "/publication",
    newTab: false,
  },
  buttonStyle: "primary",
};

function Listing(props: Partial<Parameters<typeof PostListing>[0]>) {
  return (
    <div className="max-layout:[&_section_a:nth-of-type(n+7)]:hidden">
      <PostListing
        locale="en"
        results={null}
        featured={null}
        items={[]}
        page={1}
        pageCount={1}
        hrefForPage={(page) => `/publication?page=${page}`}
        highlights={highlights}
        highlightsLabel=""
        empty={null}
        {...props}
      />
    </div>
  );
}

export const listingEntries: GalleryEntry[] = [
  {
    id: "publication/list/listing",
    frame: "full",
    render: () => (
      <Listing
        featured={featured ?? null}
        items={cards(oldestFirst)}
        pageCount={10}
      />
    ),
  },
  {
    id: "publication/search-results/listing",
    frame: "full",
    render: () => (
      <Listing results={results} items={cards(oldestFirst.slice(0, 5))} />
    ),
  },
  {
    id: "publication/search-no-results/listing",
    frame: "full",
    render: () => <Listing empty={empty} />,
  },
];
