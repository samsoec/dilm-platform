import type { PublicationHeroBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PublicationHeroSection } from "./PublicationHeroSection";
import type { RenderContext } from "./types";

const block = {
  blockType: "publicationHero",
  backgroundImage: { id: 1, alt: "Banner", filename: "b.jpg" },
  heading: { eyebrow: "Publications" },
  searchPlaceholder: "Search stories",
  searchLabel: "Search",
  allLabel: "All",
} as unknown as PublicationHeroBlock;

const context = {
  locale: "en",
  path: "/publication",
  links: {},
  publicationPage: { href: "/publication", label: "Publication" },
  recordType: undefined,
  query: { q: "acid" },
} as unknown as RenderContext;

describe("PublicationHeroSection", () => {
  afterEach(cleanup);

  it("passes q and the page path to the search form", () => {
    render(<PublicationHeroSection block={block} context={context} />);
    expect(screen.getByRole("search").getAttribute("action")).toBe(
      "/en/publication",
    );
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe(
      "acid",
    );
    expect(
      screen.getByRole("link", { name: "All" }).getAttribute("aria-current"),
    ).toBe("page");
  });
});
