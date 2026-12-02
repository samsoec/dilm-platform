import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EMPTY_BUTTON, PostListing, type ListingCard } from "./PostListing";

const card = (n: number): ListingCard => ({
  href: `/category/news/post-${n}`,
  photo: null,
  category: "News",
  title: `Post ${n}`,
  description: "Words",
  date: "Mar 12, 2026",
});

const base: Parameters<typeof PostListing>[0] = {
  locale: "en",
  results: null,
  featured: null,
  items: [],
  page: 1,
  pageCount: 1,
  hrefForPage: (page: number) => `/publication?page=${page}`,
  highlights: [],
  highlightsLabel: "",
  empty: null,
};

const html = (more: Partial<Parameters<typeof PostListing>[0]>) =>
  renderToStaticMarkup(<PostListing {...base} {...more} />);

describe("PostListing", () => {
  it("renders the featured story, list and pager", () => {
    const out = html({
      featured: card(0),
      items: [card(1), card(2)],
      pageCount: 3,
    });
    expect(out).toContain("Post 0");
    expect(out).toContain("/en/category/news/post-2");
    expect(out).toContain("/publication?page=2");
  });

  it("emphasises only the segments marked strong", () => {
    const out = html({
      results: [
        { text: "Showing ", strong: false },
        { text: "12", strong: true },
        { text: " results for ", strong: false },
        { text: "<b>re</b>", strong: true },
      ],
    });
    expect(out.match(/<strong/g)).toHaveLength(2);
    expect(out).toContain("&lt;b&gt;re&lt;/b&gt;");
    expect(out).not.toContain("<b>");
  });

  it("maps each empty-state button style to a button appearance", () => {
    expect(EMPTY_BUTTON).toEqual({
      primary: { kind: "secondary", variant: "invert" },
      light: { kind: "primary", variant: "default" },
      text: { kind: "link", variant: "invert" },
    });
  });

  it("names the side list only when it has a title", () => {
    const highlights = [{ href: "/a", category: "N", title: "One", date: "x" }];
    expect(html({ highlights })).not.toContain("aria-label");
    expect(html({ highlights, highlightsLabel: "Picks" })).toContain(
      'aria-label="Picks"',
    );
  });

  it("shows the empty state and the side list with its numbers", () => {
    const out = html({
      empty: {
        title: "No Results",
        description: "Try again",
        button: { label: "All", href: "/publication", newTab: false },
        buttonStyle: "primary",
      },
      highlights: [
        { href: "/a", category: "News", title: "One", date: "x" },
        { href: "/b", category: "News", title: "Two", date: "y" },
      ],
    });
    expect(out).toContain("No Results");
    expect(out).toContain(">All<");
    expect(out).toContain(">02<");
  });

  it("renders nothing for empty optional parts", () => {
    const out = html({});
    expect(out).not.toContain("<nav");
    expect(out).not.toContain("<h2");
    expect(out).not.toContain("<p");
  });
});
