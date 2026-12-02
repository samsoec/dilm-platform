import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FeaturedArticleCard } from "./ContentCards";

afterEach(cleanup);

describe("FeaturedArticleCard", () => {
  it("links to the post and keeps both date placements", () => {
    render(
      <FeaturedArticleCard
        href="/category/a/b"
        locale="en"
        photo={null}
        category="News"
        title="Big story"
        headingLevel={2}
        description="Summary"
        date="Mar 12, 2026"
      />,
    );
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/en/category/a/b",
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Big story",
    );
    expect(screen.getAllByText("Mar 12, 2026")).toHaveLength(2);
    expect(screen.getByText("Summary")).toBeTruthy();
  });
});
