import type { ArticleHeaderBlock, RichTextBlock } from "@dilm/shared-types";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ArticleHeader } from "./ArticleHeader";
import { groupBySection, RichTextArticle, tocItems } from "./RichTextArticle";

const text = (value: string, format = 0) => ({
  type: "text",
  text: value,
  format,
});
const h2 = (value: string) => ({
  type: "heading",
  tag: "h2",
  children: [text(value)],
});
const p = (...children: object[]) => ({ type: "paragraph", children });

const block = {
  blockType: "richText",
  heading: { align: "left" },
  showTableOfContents: true,
  tocTitle: "On This Page",
  tocAnchors: JSON.stringify([
    { text: "1. One", anchor: "1-one" },
    { text: "2. Two", anchor: "2-two" },
  ]),
  body: {
    root: {
      type: "root",
      children: [
        h2("1. One"),
        p(text("Hello "), text("bold", 1)),
        p({
          type: "link",
          fields: { url: "javascript:alert(1)" },
          children: [text("bad link")],
        }),
        h2("2. Two"),
        {
          type: "list",
          listType: "bullet",
          children: [{ type: "listitem", children: [text("item")] }],
        },
      ],
    },
  },
} as unknown as RichTextBlock;

afterEach(cleanup);

describe("RichTextArticle", () => {
  it("groups the body by H2", () => {
    const groups = groupBySection(
      (block.body as unknown as { root: { children: never[] } }).root.children,
    );
    expect(groups.map((group) => group.nodes.length)).toEqual([2, 1]);
  });

  it("reads the table of contents only when it is on", () => {
    expect(tocItems(block)).toHaveLength(2);
    expect(tocItems({ ...block, showTableOfContents: false })).toEqual([]);
    expect(tocItems({ ...block, tocAnchors: "nope" })).toEqual([]);
  });

  it("renders elements with anchors, no raw html, and drops unsafe links", () => {
    const { container } = render(<RichTextArticle block={block} />);
    expect(container.querySelector("h2#1-one")?.textContent).toBe("1. One");
    expect(container.querySelector("strong")?.textContent).toBe("bold");
    expect(container.querySelector("ul li")?.textContent).toBe("item");
    expect(container.querySelector("a[href^='javascript']")).toBeNull();
  });

  it("links the table of contents to the headings and marks the current one", () => {
    const scrolled = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrolled;
    window.matchMedia = ((query: string) =>
      ({ matches: false, media: query }) as MediaQueryList) as never;
    window.HTMLElement.prototype.getBoundingClientRect = function () {
      return { top: this.id === "2-two" ? 5000 : 0 } as DOMRect;
    };
    render(<RichTextArticle block={block} />);
    const links = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("#"));
    expect(links).toHaveLength(2);
    expect(links[0]!.getAttribute("aria-current")).toBe("location");
    fireEvent.click(links[1]!);
    expect(scrolled).toHaveBeenCalled();
    expect(links[1]!.getAttribute("aria-current")).toBe("location");
    expect(links[0]!.hasAttribute("aria-current")).toBe(false);
  });

  it("keeps anchors in step past an empty H2 and an H2 with a link", () => {
    const linked = {
      type: "heading",
      tag: "h2",
      children: [
        text("2. "),
        { type: "link", fields: { url: "/x" }, children: [text("Two")] },
      ],
    };
    const tricky = {
      ...block,
      body: {
        root: {
          type: "root",
          children: [h2("1. One"), h2("  "), linked, h2("3. Three")],
        },
      },
      tocAnchors: JSON.stringify([
        { text: "1. One", anchor: "1-one" },
        { text: "2. Two", anchor: "2-two" },
        { text: "3. Three", anchor: "3-three" },
      ]),
    } as unknown as RichTextBlock;
    const { container } = render(<RichTextArticle block={tricky} />);
    expect(container.querySelector("h2#2-two")?.textContent).toBe("2. Two");
    expect(container.querySelector("h2#3-three")).not.toBeNull();
  });

  it("names the table of contents when it has no title", () => {
    const { container } = render(
      <RichTextArticle block={{ ...block, tocTitle: null }} />,
    );
    expect(container.querySelector("nav")?.getAttribute("aria-label")).toBe(
      "On this page",
    );
  });

  it("renders nothing for an empty body", () => {
    const { container } = render(
      <RichTextArticle
        block={
          { ...block, body: { root: { type: "root", children: [] } } } as never
        }
      />,
    );
    expect(container.innerHTML).toBe("");
  });
});

describe("ArticleHeader", () => {
  const header = {
    blockType: "articleHeader",
    heading: { align: "left", description: "About it" },
    metaLabel: "Legal",
    lastUpdated: "2026-03-12T00:00:00.000Z",
  } as unknown as ArticleHeaderBlock;

  it("shows crumbs, description, label and a UTC date", () => {
    render(
      <ArticleHeader block={header} locale="en" crumbs={[{ label: "Home" }]} />,
    );
    expect(screen.getByText("About it")).toBeTruthy();
    expect(screen.getByText("Legal")).toBeTruthy();
    expect(screen.getByText("Mar 12, 2026")).toBeTruthy();
    expect(screen.getByRole("navigation")).toBeTruthy();
  });

  it("leaves out empty optional parts", () => {
    render(
      <ArticleHeader
        block={{ ...header, heading: { align: "left" }, metaLabel: null }}
        locale="en"
        crumbs={[]}
      />,
    );
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByText("Legal")).toBeNull();
  });
});
