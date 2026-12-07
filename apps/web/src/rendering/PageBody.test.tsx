import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { savedSites } from "@/content/fixtures";

import { PageBody } from "./PageBody";
import type { RenderContext } from "./types";

const [english] = savedSites;

function savedRoute(path: string) {
  return english!.routes.find((candidate) => candidate.path === path)!;
}

function renderRoute(route: ReturnType<typeof savedRoute>) {
  const context = {
    tenant: route.tenant,
    locale: route.locale,
    path: route.path,
    kind: route.kind,
    draft: false,
  } as unknown as RenderContext;
  return render(
    <PageBody
      layout={route.layout.filter((block) => block.blockType === "pageHero")}
      context={context}
      siblings={route.context.siblings}
      tabs={route.context.tabs}
    />,
  );
}

describe("PageBody", () => {
  afterEach(cleanup);

  it("lists the Investor tabs in CMS order and marks the current one", () => {
    renderRoute(savedRoute("/investor-relations/dividend"));
    expect(screen.getByRole("navigation", { name: "Investor" })).toBeTruthy();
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

  it("keeps the menu when the section has a translated address", () => {
    const route = savedRoute("/investor-relations/dividend");
    const translated = (path: string) =>
      path.replace("/investor-relations/", "/hubungan-investor/");
    renderRoute({
      ...route,
      path: translated(route.path),
      context: {
        ...route.context,
        siblings: route.context.siblings.map((item) => ({
          ...item,
          path: translated(item.path),
        })),
      },
    });
    expect(
      within(screen.getByRole("navigation"))
        .getByRole("link", { name: "Dividend" })
        .getAttribute("href"),
    ).toBe("/en/hubungan-investor/dividend");
  });

  it("shows no tab menu when the parent does not ask for tabs", () => {
    const route = savedRoute("/investor-relations/dividend");
    expect(route.context.siblings.length).toBeGreaterThan(1);
    renderRoute({ ...route, context: { ...route.context, tabs: null } });
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
