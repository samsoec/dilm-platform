import type { PostListingBlock } from "@dilm/shared-types";
import { describe, expect, it } from "vitest";

import { buttonHref, listingPageHref } from "./listingCards";

type Button = PostListingBlock["emptyState"]["button"];

const button = (more: Partial<Button>) =>
  ({ type: "internal", buttonStyle: "primary", ...more }) as Button;

describe("buttonHref", () => {
  const links = { "posts:5": "/category/a/five" };

  it("follows a reference through the link map", () => {
    const reference = { relationTo: "posts", value: { id: 5 } };
    expect(
      buttonHref(button({ type: "reference", reference } as never), links),
    ).toBe("/category/a/five");
    expect(
      buttonHref(
        button({
          type: "reference",
          reference: { relationTo: "posts", value: 9 },
        } as never),
        links,
      ),
    ).toBeNull();
    expect(buttonHref(button({ type: "reference" }), links)).toBeNull();
  });

  it("accepts a site path and an http address only", () => {
    expect(buttonHref(button({ internalPath: "/publication" }), {})).toBe(
      "/publication",
    );
    for (const internalPath of ["//evil.test", "javascript:alert(1)", ""]) {
      expect(buttonHref(button({ internalPath }), {})).toBeNull();
    }
    expect(
      buttonHref(
        button({ type: "external", externalUrl: "https://a.test/x" }),
        {},
      ),
    ).toBe("https://a.test/x");
    for (const externalUrl of ["javascript:alert(1)", "//a.test", null]) {
      expect(
        buttonHref(button({ type: "external", externalUrl }), {}),
      ).toBeNull();
    }
  });
});

describe("listingPageHref", () => {
  it("keeps the query, drops page 1 and encodes odd input", () => {
    expect(listingPageHref("/publication", "", 1)).toBe("/publication");
    expect(listingPageHref("/publication", "alum", 1)).toBe(
      "/publication?q=alum",
    );
    expect(listingPageHref("/publication", 'a b&c="d"', 3)).toBe(
      "/publication?q=a+b%26c%3D%22d%22&page=3",
    );
  });
});
