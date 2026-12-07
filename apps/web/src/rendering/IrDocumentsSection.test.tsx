// @vitest-environment jsdom
import type { IrDocumentsBlock, SiteRoute } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getIrDocuments } from "@/content/client";
import { savedSites } from "@/content/fixtures";
import { defaultFixtures, fixtureTransport } from "@/content/transport";

import { IrDocumentsSection } from "./IrDocumentsSection";
import type { RenderContext } from "./types";

vi.mock("next/cache", () => ({
  unstable_cache: (read: () => unknown) => read,
}));

vi.mock("@/content/client", { spy: true });

const PATH = "/investor-relations/investor-information";

const route = savedSites[0]!.routes.find(
  (candidate) => candidate.path === PATH,
) as SiteRoute;
const block = route.layout.find(
  (candidate) => candidate.blockType === "irDocuments",
) as IrDocumentsBlock;

async function show(page?: string, over: Partial<IrDocumentsBlock> = {}) {
  vi.stubEnv("CONTENT_TRANSPORT", "fixture");
  const context = {
    tenant: "duniakimia",
    locale: "en",
    path: PATH,
    query: page ? { page } : undefined,
    draft: false,
  } as RenderContext;
  render(await IrDocumentsSection({ block: { ...block, ...over }, context }));
}

const cards = () =>
  screen.queryAllByRole("link").filter((link) => link.querySelector("h3"));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("investor documents list", () => {
  it("shows the first page of cards, newest first, linking to the PDF", async () => {
    await show();
    expect(screen.getByText("INFORMATION DISCLOSURE")).toBeTruthy();
    expect(cards()).toHaveLength(10);
    const [first] = cards();
    expect(first!.getAttribute("href")).toMatch(
      /^\/ir-documents\/public-disclosure-en-1\.pdf$/,
    );
    expect(first!.getAttribute("target")).toBe("_blank");
    expect(first!.textContent).toContain("Investor");
    expect(first!.textContent).toContain("Public disclosure 1 (EN)");
    expect(first!.textContent).toContain("Dec 15, 2026");
    expect(
      screen.getAllByRole("link", { name: "2" })[0]!.getAttribute("href"),
    ).toBe(`/en${PATH}?page=2`);
  });

  it("shows the rest on the next page", async () => {
    await show("2");
    expect(cards()).toHaveLength(2);
  });

  it("follows the block's page size", async () => {
    await show(undefined, { pageSize: 20 });
    expect(cards()).toHaveLength(12);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("shows only the heading without documents", async () => {
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      tenant: "duniakimia",
      locale: "en",
      types: ["public-disclosure"],
      items: [],
    });
    await show();
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("asks for the same types in any order", async () => {
    const asked: string[] = [];
    const saved = fixtureTransport(defaultFixtures());
    const transport: typeof saved = (path, init) => {
      asked.push(path);
      return saved(path, init);
    };
    await getIrDocuments(
      {
        tenant: "duniakimia",
        locale: "en",
        types: ["public-disclosure", "news"],
      },
      { transport },
    ).catch(() => null);
    expect(asked[0]).toContain("types=news%2Cpublic-disclosure");
  });
});
