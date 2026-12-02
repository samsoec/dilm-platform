import type { PostArticleBlock, RecordHeroBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PostArticleSection } from "./PostArticleSection";
import { RecordHeroSection } from "./RecordHeroSection";
import type { RenderContext } from "./types";

const post = {
  id: 7,
  title: "Driving Progress",
  excerpt: "A story.",
  publishedAt: "2026-03-12T00:00:00.000Z",
  primaryCategory: { id: 1, name: "News" },
  body: { root: { children: [] } },
};

const neighbour = (id: number) => ({
  id,
  title: `Post ${id}`,
  publishedAt: "2026-08-25T00:00:00.000Z",
  primaryCategory: { id: 1, name: "News" },
});

const context = {
  locale: "en",
  recordType: "post",
  record: post,
  links: { "posts:8": "/news/post-8", "posts:9": "/news/post-9" },
  breadcrumbs: [],
  publicationPage: { label: "Publications", href: "/publication" },
  neighbours: { previous: neighbour(8), next: neighbour(9) },
} as unknown as RenderContext;

describe("post detail sections", () => {
  afterEach(cleanup);

  it("builds the hero from the post and the last breadcrumb label", () => {
    render(
      <RecordHeroSection
        block={
          {
            blockType: "recordHero",
            currentLabel: "Detail Article",
          } as RecordHeroBlock
        }
        context={context}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Driving Progress",
    );
    expect(screen.getByText("Detail Article")).toBeTruthy();
    expect(screen.getByText("Mar 12, 2026")).toBeTruthy();
    expect(screen.getByText("News")).toBeTruthy();
  });

  it("renders nothing off a post page", () => {
    const other = { ...context, recordType: "product" } as RenderContext;
    const { container } = render(
      <RecordHeroSection
        block={{ blockType: "recordHero" } as RecordHeroBlock}
        context={other}
      />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("links the neighbours it can resolve and drops the rest", () => {
    render(
      <PostArticleSection
        block={
          {
            blockType: "postArticle",
            previousLabel: "Previous",
            nextLabel: "Next",
          } as PostArticleBlock
        }
        context={
          {
            ...context,
            links: { "posts:8": "/news/post-8" },
          } as RenderContext
        }
      />,
    );
    expect(
      screen
        .getByRole("link", { name: "Previous: Post 8" })
        .getAttribute("href"),
    ).toBe("/en/news/post-8");
    expect(screen.queryByRole("link", { name: /Next/ })).toBeNull();
  });

  it("leaves out the category and date when the post has none", () => {
    const bare = {
      ...context,
      record: { title: "Driving Progress" },
    } as unknown as RenderContext;
    render(
      <RecordHeroSection
        block={{ blockType: "recordHero" } as RecordHeroBlock}
        context={bare}
      />,
    );
    expect(screen.queryByText("News")).toBeNull();
    expect(screen.queryByText(/2026/)).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
  });
});
