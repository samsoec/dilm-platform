import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { routes } from "@/content/fixtures/duniakimia.en";

import { Breadcrumb } from "../Breadcrumb";
import { Block, type LexicalNode } from "./lexical";

const text = (value: string): LexicalNode => ({ type: "text", text: value });
const cell = (value: string, extra: LexicalNode = {}): LexicalNode => ({
  type: "tablecell",
  ...extra,
  children: [{ type: "paragraph", children: [text(value)] }],
});

const exportedImageBlocks = (
  routes as unknown as { body?: unknown }[] as never as {
    kind: string;
    doc?: { body?: { root?: { children?: LexicalNode[] } } };
  }[]
)
  .flatMap((route) => route.doc?.body?.root?.children ?? [])
  .filter((node) => node.type === "block");

afterEach(cleanup);

const html = (node: LexicalNode) => render(<Block node={node} />).container;

describe("Block", () => {
  it("renders header cells and spans in a table", () => {
    const table = html({
      type: "table",
      children: [
        {
          type: "tablerow",
          children: [cell("Head", { headerState: 1, colSpan: 2 }), cell("x")],
        },
        { type: "tablerow", children: [cell("a", { rowSpan: 2 }), cell("b")] },
      ],
    });
    const th = table.querySelector("th");
    expect(th?.textContent).toBe("Head");
    expect(th?.getAttribute("colspan")).toBe("2");
    expect(table.querySelectorAll("td")).toHaveLength(3);
    expect(table.querySelector("td[rowspan='2']")?.textContent).toBe("a");
  });

  it("renders a populated upload and skips an unpopulated one", () => {
    const media = {
      filename: "a.jpg",
      alt: "An image",
      width: 100,
      height: 50,
    };
    expect(
      html({ type: "upload", value: media }).querySelector("img"),
    ).not.toBeNull();
    expect(html({ type: "upload", value: 7 }).innerHTML).toBe("");
    expect(html({ type: "upload", value: null }).innerHTML).toBe("");
  });

  it("renders the media block nodes the post body editor stores", () => {
    const media = {
      filename: "a.jpg",
      alt: "An image",
      width: 100,
      height: 50,
    };
    const block = (fields: object): LexicalNode => ({
      type: "block",
      fields: { id: "x", ...fields },
    });
    const image = html(
      block({ blockType: "image", image: media, caption: "Caption" }),
    );
    expect(image.querySelector("img")).not.toBeNull();
    expect(image.querySelector("figcaption")?.textContent).toBe("Caption");
    expect(html(block({ blockType: "image", image: 7 })).innerHTML).toBe("");
    const video = html(
      block({ blockType: "video", url: "https://youtu.be/dQw4w9WgXcQ" }),
    );
    expect(video.querySelector("iframe")?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(html(block({ blockType: "video", url: "nope" })).innerHTML).toBe("");
    const pdf = html(
      block({
        blockType: "attachment",
        document: { filename: "r.pdf", title: "Report" },
      }),
    );
    expect(pdf.querySelector("a")?.textContent).toBe("Report");
    expect(pdf.querySelector("a")?.getAttribute("href")).toContain("r.pdf");
    expect(
      html(block({ blockType: "attachment", document: { title: "x" } }))
        .innerHTML,
    ).toBe("");
    expect(html(block({ blockType: "mystery" })).innerHTML).toBe("");
  });

  it("renders the image blocks of a real CMS export as images", () => {
    expect(exportedImageBlocks.length).toBeGreaterThanOrEqual(3);
    for (const node of exportedImageBlocks) {
      expect(node.fields?.blockType ?? "image").toBe("image");
      expect(html(node).querySelector("img")).not.toBeNull();
    }
  });

  it("renders nothing for an unknown node type", () => {
    expect(html({ type: "mystery", children: [text("x")] }).innerHTML).toBe("");
  });

  it("renders nested lists", () => {
    const list = html({
      type: "list",
      listType: "number",
      children: [
        {
          type: "listitem",
          children: [
            text("outer"),
            {
              type: "list",
              listType: "bullet",
              children: [{ type: "listitem", children: [text("inner")] }],
            },
          ],
        },
      ],
    });
    expect(list.querySelector("ol > li > ul > li")?.textContent).toBe("inner");
  });

  it("refuses protocol-relative links", () => {
    const link = (url: string) =>
      html({
        type: "paragraph",
        children: [{ type: "link", fields: { url }, children: [text("go")] }],
      });
    expect(link("//evil.com").querySelector("a")).toBeNull();
    expect(link("/about").querySelector("a")?.getAttribute("href")).toBe(
      "/about",
    );
  });
});

describe("Breadcrumb tone", () => {
  const items = [{ label: "Home", href: "/" }, { label: "Here" }];
  it("is inverted by default and dark text on request", () => {
    const invert = render(<Breadcrumb locale="en" items={items} />).container;
    expect(invert.querySelector("ol")?.className).toContain("text-text-invert");
    cleanup();
    const plain = render(
      <Breadcrumb locale="en" items={items} tone="default" />,
    ).container;
    expect(plain.querySelector("ol")?.className).toContain("text-text-default");
    expect(plain.querySelector("ol")?.className).not.toContain(
      "text-text-invert",
    );
  });
});
