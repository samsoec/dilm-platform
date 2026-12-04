import {
  SITE_LOCALES,
  TENANT_SLUGS,
  type PostListingBlock,
  type PublicationHeroBlock,
  type SitePostListing,
} from "@dilm/shared-types";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPostListing } from "@/content/client";
import { savedSites } from "@/content/fixtures";
import { defaultFixtures, fixtureTransport } from "@/content/transport";

import { PostListingSection } from "./PostListingSection";
import { labelSegments, loadPostListing, postListingView } from "./postListing";
import { publicationTabs } from "./publicationTabs";
import type { RenderContext } from "./types";

const cached = vi.hoisted(() => vi.fn());
const cms = vi.hoisted(() => vi.fn());

vi.mock("@/cms/signedFetch", () => ({ cmsFetch: cms }));

vi.mock("next/cache", () => ({
  unstable_cache: (
    read: () => unknown,
    key: string[],
    options: { tags: string[] },
  ) => {
    cached(key, options.tags);
    return read;
  },
}));

const transport = fixtureTransport(defaultFixtures());

const publication = savedSites
  .find(({ layout }) => layout.tenant === "indoacid" && layout.locale === "en")!
  .routes.find((route) => route.path === "/publication")!;

const block = publication.layout.find(
  (row) => row.blockType === "postListing",
) as PostListingBlock;

const context = (more: Partial<RenderContext> = {}): RenderContext => ({
  tenant: "indoacid",
  locale: "en",
  kind: "page",
  path: "/publication",
  recordType: null,
  links: {},
  breadcrumbs: [],
  publicationPage: { label: "Publication", href: "/publication" },
  companies: {},
  currentCompanyId: null,
  draft: false,
  ...more,
});

const listing = (more: Partial<SitePostListing>): SitePostListing => ({
  tenant: "indoacid",
  locale: "en",
  query: "",
  featured: null,
  items: [],
  total: 0,
  page: 1,
  pageCount: 1,
  links: {},
  ...more,
});

beforeEach(() => cached.mockClear());

describe("post listing states", () => {
  const lead = { id: 1 } as never;

  it("shows the featured story and the list without a query", async () => {
    const view = await loadPostListing(block, context(), { transport });
    expect(view.state).toBe("initial");
    expect(view.featured).not.toBeNull();
    expect(view.items).toHaveLength(block.pageSize);
    expect(view.resultsLabel).toBeNull();
    expect(view.emptyState).toBeNull();
    expect(view.highlights).toBe(block.highlights);
  });

  it("shows the results line and hides the featured story", async () => {
    const view = await loadPostListing(
      block,
      context({ query: { q: " DILM " } }),
      { transport },
    );
    expect(view.state).toBe("search");
    expect(view.featured).toBeNull();
    expect(view.resultsLabel).toBe(
      `Showing ${view.items.length} results for “DILM”`,
    );
    expect(view.highlights).toBe(block.highlights);
  });

  it("shows the empty state when nothing matches", async () => {
    const view = await loadPostListing(
      block,
      context({ query: { q: "zzz" } }),
      { transport },
    );
    expect(view.state).toBe("empty");
    expect(view.emptyState?.title).toBe("No Results Found for “zzz”");
    expect(view.emptyState?.button.label).toBe("View All Publications");
    expect(view.resultsLabel).toBeNull();
    expect(view.highlights).toBe(block.highlights);
  });

  it("shows the no-posts state when the listing is empty and nobody searches", () => {
    const view = postListingView(
      {
        ...block,
        noPostsState: { title: "No publications yet", description: "Soon." },
      },
      listing({ total: 0 }),
      "en",
    );
    expect(view.state).toBe("none");
    expect(view.emptyState?.title).toBe("No publications yet");
    expect(view.emptyState?.description).toBe("Soon.");
    expect(view.featured).toBeNull();
    expect(view.resultsLabel).toBeNull();
  });

  it("reads the requested page", async () => {
    const view = await loadPostListing(
      block,
      context({ query: { page: "2" } }),
      { transport },
    );
    expect([view.page, view.pageCount, view.featured]).toEqual([2, 2, null]);
  });

  it.each([
    ["en", "1,283"],
    ["id", "1.283"],
  ] as const)("formats the count for %s", (locale, count) => {
    const view = postListingView(
      block,
      listing({ query: "Company", total: 1283, featured: lead }),
      locale,
    );
    expect(view.resultsLabel).toContain(count);
  });

  it("fills each token once and keeps the query as typed", () => {
    const query = "{count} $& <b>";
    const view = postListingView(block, listing({ query, total: 2 }), "en");
    expect(view.resultsLabel).toBe(`Showing 2 results for “${query}”`);
  });

  it("never renders the query as HTML", async () => {
    const q = "<img src=x onerror=alert(1)>";
    cms.mockResolvedValue(Response.json({ data: listing({ query: q }) }));
    const html = renderToStaticMarkup(
      await PostListingSection({ block, context: context({ query: { q } }) }),
    );
    expect(html).toContain('data-listing-state="empty"');
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });

  it("holds the four listing states of every company and language", () => {
    for (const tenant of TENANT_SLUGS) {
      for (const locale of SITE_LOCALES) {
        const site = savedSites.find(
          ({ layout }) => layout.tenant === tenant && layout.locale === locale,
        )!;
        expect(site.listings).toHaveLength(4);
        for (const { answer } of site.listings) {
          expect(answer.tenant).toBe(tenant);
          for (const post of answer.items) {
            expect((post.tenant as { slug: string }).slug).toBe(tenant);
          }
        }
      }
    }
  });
});

describe("results label segments", () => {
  it("marks only the filled tokens strong", () => {
    expect(
      labelSegments("Showing {count} results for “{query}”", {
        count: "12",
        query: "re",
      }),
    ).toEqual([
      { text: "Showing ", strong: false },
      { text: "12", strong: true },
      { text: " results for “", strong: false },
      { text: "re", strong: true },
      { text: "”", strong: false },
    ]);
  });

  it("keeps a query equal to the count or to a token as plain text", () => {
    const segments = labelSegments("{count} for {query}", {
      count: "12",
      query: "{count}",
    });
    expect(segments.filter((part) => part.strong).map((p) => p.text)).toEqual([
      "12",
      "{count}",
    ]);
    expect(segments.map((part) => part.text).join("")).toBe("12 for {count}");
  });

  it("bolds exactly two pieces in the rendered section", async () => {
    cms.mockResolvedValue(
      Response.json({
        data: listing({ query: "re", total: 12, items: [] }),
      }),
    );
    const html = renderToStaticMarkup(
      await PostListingSection({
        block,
        context: context({ query: { q: "re" } }),
      }),
    );
    expect(html.match(/<strong/g)).toHaveLength(2);
  });
});

describe("post listing section wiring", () => {
  it("passes q and page to the read and keeps q in the pager links", async () => {
    cms.mockClear();
    cms.mockResolvedValue(
      Response.json({
        data: listing({ query: "a b", total: 30, page: 2, pageCount: 3 }),
      }),
    );
    const html = renderToStaticMarkup(
      await PostListingSection({
        block,
        context: context({ query: { q: "a b", page: "2" } }),
      }),
    );
    const asked = String(cms.mock.calls[0]![0]);
    expect(asked).toContain("q=a%20b");
    expect(asked).toContain("page=2");
    expect(html).toContain("/en/publication?q=a+b&amp;page=3");
    expect(html).toContain('href="/en/publication?q=a+b"');
  });
});

describe("post listing reads", () => {
  const input = {
    tenant: "indoacid",
    locale: "en",
    source: "all",
    pageSize: 10,
    featured: (block.featured as { id: number }).id,
  } as const;

  it("caches the listing without parameters under the post list tag", async () => {
    await getPostListing(input, { transport });
    expect(cached).toHaveBeenCalledTimes(1);
    expect(cached.mock.calls[0]![1]).toContain("list:indoacid:posts");
  });

  it.each([{ q: "DILM" }, { q: "" }, { page: "2" }, { page: "1" }])(
    "never caches a request for %o",
    async (query) => {
      await getPostListing({ ...input, ...query }, { transport });
      expect(cached).not.toHaveBeenCalled();
    },
  );

  it("asks for the open category tab with the query", async () => {
    const asked = vi.fn(async () =>
      Response.json({ data: listing({ query: "alum" }) }),
    );
    await loadPostListing(
      { ...block, source: "currentCategory", featured: null },
      context({
        recordType: "category",
        record: { id: 7 } as never,
        query: { q: "alum", page: "3" },
      }),
      { transport: asked },
    );
    expect(asked.mock.calls[0]).toEqual([
      "/api/site/posts?tenant=indoacid&locale=en&source=currentCategory&category=7&pageSize=10&q=alum&page=3",
      expect.anything(),
    ]);
  });
});

describe("publication tabs", () => {
  const hero = {
    blockType: "publicationHero",
    allLabel: "All Updates",
    categories: [
      { id: 1, name: "Company News" },
      { id: 2, name: "Events" },
      { id: 3, name: "Unpublished" },
    ],
  } as unknown as PublicationHeroBlock;
  const links = {
    "categories:1": "/category/company-news",
    "categories:2": "/category/events",
  };

  it("opens All on the Publication page and searches it", () => {
    expect(publicationTabs(hero, context({ links }))).toEqual({
      tabs: [
        { label: "All Updates", href: "/en/publication", active: true },
        {
          label: "Company News",
          href: "/en/category/company-news",
          active: false,
        },
        { label: "Events", href: "/en/category/events", active: false },
      ],
      searchAction: "/en/publication",
    });
  });

  it("marks the category in context and keeps a search inside it", () => {
    const { tabs, searchAction } = publicationTabs(
      hero,
      context({
        locale: "id",
        links,
        path: "/category/events",
        recordType: "category",
        record: { id: 2 } as never,
      }),
    );
    expect(tabs.map((tab) => tab.active)).toEqual([false, false, true]);
    expect(searchAction).toBe("/id/category/events");
  });

  it("drops All while no Publication page is set", () => {
    const { tabs } = publicationTabs(
      hero,
      context({ links, publicationPage: null }),
    );
    expect(tabs.map((tab) => tab.label)).toEqual(["Company News", "Events"]);
  });
});
