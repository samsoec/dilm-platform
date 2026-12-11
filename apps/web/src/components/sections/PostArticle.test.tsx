import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { routes } from "@/content/fixtures/duniakimia.en";

import { groupPostBody, PostArticle } from "./PostArticle";

const p = (text: string) => ({
  type: "paragraph",
  children: [{ type: "text", text }],
});
const h2 = (text: string) => ({
  type: "heading",
  tag: "h2",
  children: [{ type: "text", text }],
});

const exportedImageBlocks = (
  routes as unknown as { body?: unknown }[] as never as {
    kind: string;
    doc?: { body?: { root?: { children?: { type?: string }[] } } };
  }[]
)
  .flatMap((route) => route.doc?.body?.root?.children ?? [])
  .filter((node) => node.type === "block");
const up = { type: "upload", value: null };
const imageBlock = {
  type: "block",
  version: 2,
  format: "",
  fields: { id: "a1", blockType: "image", image: null },
};

describe("groupPostBody", () => {
  it("keeps an image with the heading that follows it", () => {
    const groups = groupPostBody([h2("A"), p("a"), up, h2("B"), p("b")]);
    expect(groups.map((g) => [g.media.length, g.nodes.length])).toEqual([
      [0, 1],
      [1, 1],
    ]);
    expect(groups[1]!.heading?.children?.[0]?.text).toBe("B");
  });

  it("treats body media blocks as media and other blocks as text", () => {
    const groups = groupPostBody([h2("A"), imageBlock, h2("B"), p("b")]);
    expect(groups.map((g) => g.media.length)).toEqual([0, 1]);
    const other = { type: "block", fields: { blockType: "mystery" } };
    expect(groupPostBody([other])[0]!.media).toHaveLength(0);
  });

  it("counts the image blocks of a real CMS export as media", () => {
    expect(exportedImageBlocks.length).toBeGreaterThanOrEqual(3);
    const groups = groupPostBody([h2("A"), ...exportedImageBlocks]);
    expect(groups.flatMap((g) => g.media)).toHaveLength(
      exportedImageBlocks.length,
    );
  });

  it("starts with loose paragraphs when there is no heading", () => {
    expect(groupPostBody([p("a")])).toHaveLength(1);
  });
});

const item = (n: number) => ({
  href: `/post-${n}`,
  category: "News",
  title: `Post ${n}`,
  date: "Mar 12, 2026",
});

const body = { root: { children: [h2("Intro"), p("Hello")] } };

describe("PostArticle", () => {
  afterEach(cleanup);

  it("renders the body, highlights and keyboard reachable neighbours", () => {
    render(
      <PostArticle
        locale="en"
        cover={null}
        body={body}
        highlightsTitle="Highlighted Updates"
        highlights={[item(1), item(2)]}
        previous={{ ...item(3), label: "Previous" }}
        next={{ ...item(4), label: "Next" }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Intro" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Highlighted Updates" }),
    ).toBeTruthy();
    const previous = screen.getByRole("link", { name: "Previous: Post 3" });
    expect(previous.getAttribute("href")).toBe("/en/post-3");
    expect(
      screen.getByRole("link", { name: "Next: Post 4" }).tabIndex,
    ).not.toBe(-1);
  });

  it("renders nothing for optional parts that are empty", () => {
    const { container } = render(
      <PostArticle
        locale="en"
        cover={null}
        body={body}
        highlightsTitle=""
        highlights={[]}
        previous={null}
        next={null}
      />,
    );
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelector("hr")).toBeNull();
    expect(container.querySelector("aside")).toBeNull();
  });

  it("falls back to a dictionary name when the labels are empty", () => {
    render(
      <PostArticle
        locale="en"
        cover={null}
        body={body}
        highlightsTitle=""
        highlights={[]}
        previous={{ ...item(3), label: "" }}
        next={{ ...item(4), label: "" }}
      />,
    );
    expect(
      screen.getByRole("link", { name: "Previous page: Post 3" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Next page: Post 4" }),
    ).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
  });

  it("renders the cover image from the media record", () => {
    const { container } = render(
      <PostArticle
        locale="en"
        cover={{
          id: 1,
          alt: "Lead",
          filename: "lead.jpg",
          width: 1200,
          height: 800,
        }}
        body={body}
        highlightsTitle=""
        highlights={[]}
        previous={null}
        next={null}
      />,
    );
    const image = container.querySelector("img");
    expect(image?.getAttribute("alt")).toBe("Lead");
    expect(image?.getAttribute("src")).toContain("lead.jpg");
  });
});
