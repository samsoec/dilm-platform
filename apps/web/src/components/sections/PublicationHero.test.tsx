import type { PublicationHeroBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PublicationHero } from "./PublicationHero";

const block = (extra: Partial<PublicationHeroBlock> = {}) =>
  ({
    blockType: "publicationHero",
    backgroundImage: { id: 1, alt: "Banner", filename: "b.jpg" },
    heading: { eyebrow: "Publications", description: "Stay informed" },
    searchPlaceholder: "Search stories",
    searchLabel: "Search",
    ...extra,
  }) as unknown as PublicationHeroBlock;

const tabs = [
  { label: "All Updates", href: "/en/publication", active: true },
  { label: "News", href: "/en/category/news", active: false },
];

describe("PublicationHero", () => {
  afterEach(cleanup);

  it("submits the search as q to the page address and keeps the query", () => {
    render(
      <PublicationHero
        block={block()}
        tabs={tabs}
        searchAction="/en/publication"
        query="acid"
      />,
    );
    const form = screen.getByRole("search");
    expect(form.getAttribute("method")).toBe("get");
    expect(form.getAttribute("action")).toBe("/en/publication");
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    expect(input.name).toBe("q");
    expect(input.value).toBe("acid");
  });

  it("renders the tabs as links and marks the active one", () => {
    render(<PublicationHero block={block()} tabs={tabs} searchAction="/x" />);
    const all = screen.getByRole("link", { name: "All Updates" });
    expect(all.getAttribute("aria-current")).toBe("page");
    expect(
      screen.getByRole("link", { name: "News" }).getAttribute("href"),
    ).toBe("/en/category/news");
    expect(
      screen.getByRole("link", { name: "News" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("renders neither search nor tabs when they are empty", () => {
    render(
      <PublicationHero
        block={block({ searchPlaceholder: null })}
        tabs={[]}
        searchAction="/x"
      />,
    );
    expect(screen.queryByRole("search")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
