import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { savedSites } from "@/content/fixtures";

import { PageBody } from "./PageBody";
import type { RenderContext } from "./types";

const [english] = savedSites;

function renderRoute(path: string) {
  const route = english!.routes.find((candidate) => candidate.path === path)!;
  const context = {
    tenant: route.tenant,
    locale: route.locale,
    path: route.path,
    kind: route.kind,
    breadcrumbs: route.context.breadcrumbs,
    draft: false,
  } as unknown as RenderContext;
  return render(
    <PageBody
      layout={route.layout.filter((block) => block.blockType === "pageHero")}
      context={context}
      siblings={route.context.siblings}
    />,
  );
}

describe("PageBody", () => {
  afterEach(cleanup);

  it("lists the Investor tabs in CMS order and marks the current one", () => {
    renderRoute("/investor-relations/dividend");
    const links = within(screen.getByRole("navigation")).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Investor Information",
      "Financial Highlights",
      "Dividend",
      "Bonds",
      "Stocks",
      "Shareholders",
      "Reports",
      "Investor Relations",
    ]);
    expect(
      links.filter((link) => link.getAttribute("aria-current") === "page"),
    ).toEqual([links[2]]);
    expect(links[2]!.getAttribute("href")).toBe(
      "/en/investor-relations/dividend",
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "Transparent Information.",
    );
  });

  it("shows no tab menu outside the Investor section", () => {
    renderRoute("/career");
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
