// @vitest-environment jsdom
import type { IrContactBlock, SiteRoute } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { savedSites } from "@/content/fixtures";

import { IrContactSection } from "./IrContactSection";
import type { RenderContext } from "./types";

const blocks = savedSites.map((site) => {
  const route = site.routes.find(
    (candidate) => candidate.path === "/investor-relations/contact",
  ) as SiteRoute;
  return route.layout.find(
    (candidate) => candidate.blockType === "irContact",
  ) as IrContactBlock;
});
const block = blocks[0]!;

function show(over: Partial<IrContactBlock> = {}) {
  const context = { tenant: "duniakimia", locale: "en" } as RenderContext;
  return render(
    <IrContactSection block={{ ...block, ...over }} context={context} />,
  );
}

const hrefs = () =>
  screen.queryAllByRole("link").map((link) => link.getAttribute("href"));

afterEach(cleanup);

describe("investor relations contact", () => {
  it("shows the heading, company, address and call and email links", () => {
    const { container } = show();
    expect(screen.getByText("INVESTOR RELATIONS")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Connect With Our Investor Relations Team",
    );
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe(
      block.company,
    );
    expect(block.address.split("\n")).toHaveLength(4);
    expect(
      screen.getByText(block.address, { normalizer: (text) => text }),
    ).toBeTruthy();
    expect(hrefs()).toEqual([
      "tel:+62711311772",
      "mailto:investor.relations@dilmgroup.com",
    ]);
    expect(
      screen.getAllByRole("link").every((link) => link.querySelector("svg")),
    ).toBe(true);
    expect(container.querySelectorAll("[data-reveal]")).toHaveLength(2);
  });

  it("links each of several phone numbers on its own", () => {
    show({ phone: "(+62) 313-951-670 / (+62) 313-951-669" });
    expect(hrefs().slice(0, 2)).toEqual([
      "tel:+62313951670",
      "tel:+62313951669",
    ]);
  });

  it("renders nothing for empty fields", () => {
    const { container } = show({
      heading: { align: "left" },
      company: "",
      address: " ",
      phone: "",
      email: "",
    });
    expect(container.textContent).toBe("");
    expect(container.querySelectorAll("h2, h3, p, a, svg")).toHaveLength(0);
    expect(container.querySelectorAll("[data-reveal]")).toHaveLength(1);
  });

  it("renders the saved contact tab of every company and language", () => {
    for (const saved of blocks) {
      show(saved);
      expect(hrefs().some((href) => href?.startsWith("tel:"))).toBe(true);
      expect(hrefs().some((href) => href?.startsWith("mailto:"))).toBe(true);
      cleanup();
    }
  });
});
