// @vitest-environment jsdom
import type { IrDocumentsBlock, SiteRoute } from "@dilm/shared-types";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

const EMPTY = {
  emptyState: { title: "No documents yet", description: "Soon." },
};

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
    await show(undefined, { emptyState: { title: "", description: "" } });
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByText("No documents yet")).toBeNull();
  });

  it("shows the empty state and no pagination without documents", async () => {
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      tenant: "duniakimia",
      locale: "en",
      types: ["public-disclosure"],
      items: [],
    });
    await show(undefined, EMPTY);
    expect(screen.getByText("No documents yet")).toBeTruthy();
    expect(screen.getByText("Soon.")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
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

describe("investor documents grid", () => {
  const REPORTS = "/investor-relations/reports";
  const grid = savedSites[0]!.routes
    .find((candidate) => candidate.path === REPORTS)!
    .layout.find(
      (candidate) => candidate.blockType === "irDocuments",
    ) as IrDocumentsBlock;

  const showGrid = (over: Partial<IrDocumentsBlock> = {}) =>
    show(undefined, { ...grid, ...over });

  const titles = () => cards().map((card) => card.querySelector("h3")!);

  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    window.history.replaceState(null, "", `/en${REPORTS}`);
    vi.mocked(getIrDocuments).mockClear();
  });

  it("shows the sub-tabs in the block's order with the first one open", async () => {
    await showGrid({ documentTypes: [...grid.documentTypes!].reverse() });
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      "Sustainability Reports",
      "News",
      "Audited Financial",
      "Quarterly Reports",
      "Annual Reports",
    ]);
    expect(tabs[0]!.getAttribute("aria-selected")).toBe("true");
  });

  it("switches type and page without reading again", async () => {
    await showGrid({ pageSize: 4 });
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(cards()).toHaveLength(4);
    expect(titles()[0]!.textContent).toContain("Annual report 1");
    expect(cards()[0]!.getAttribute("href")).toMatch(
      /^\/ir-documents\/annual-report-en-1\.pdf$/,
    );
    expect(cards()[0]!.getAttribute("target")).toBe("_blank");

    fireEvent.click(screen.getAllByRole("link", { name: "2" })[0]!);
    expect(cards()).toHaveLength(2);
    expect(window.location.search).toBe("?page=2");

    fireEvent.click(screen.getByRole("tab", { name: "News" }));
    expect(window.location.search).toBe("?type=news");
    expect(cards()).toHaveLength(4);
    expect(titles()[0]!.textContent).toContain("News 1");
    expect(getIrDocuments).toHaveBeenCalledTimes(1);
  });

  const overlay = (card: HTMLElement) =>
    card.querySelector("h3")!.parentElement!.parentElement!;

  it("keeps the title of a card without a cover visible", async () => {
    const saved = await getIrDocuments(
      { tenant: "duniakimia", locale: "en", types: grid.documentTypes },
      { transport: fixtureTransport(defaultFixtures()) },
    );
    const [first, second] = saved.items.filter(
      (item) => item.documentType === "annual-report",
    );
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      ...saved,
      items: [
        { ...first!, coverImage: null },
        {
          ...second!,
          coverImage: {
            id: 1,
            mimeType: "image/png",
            alt: "",
            filename: "cover.png",
            url: null,
            width: 265,
            height: 353,
          },
        },
      ],
    });
    await showGrid();
    const [coverless, covered] = cards();
    expect(overlay(coverless!).className).not.toContain("opacity-0");
    expect(overlay(covered!).className).toContain("opacity-0");
  });

  it("shows no cards for a type without documents", async () => {
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      tenant: "duniakimia",
      locale: "en",
      types: ["news"],
      items: [],
    });
    await showGrid(EMPTY);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("No documents yet")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("shows nothing extra for an empty tab when the title is blank", async () => {
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      tenant: "duniakimia",
      locale: "en",
      types: ["news"],
      items: [],
    });
    await showGrid({ emptyState: { title: " ", description: "Soon." } });
    expect(screen.queryByText("Soon.")).toBeNull();
    expect(document.querySelector("[data-empty-state]")).toBeNull();
  });

  it("swaps the message for cards when switching from an empty tab", async () => {
    const saved = await getIrDocuments(
      { tenant: "duniakimia", locale: "en", types: grid.documentTypes },
      { transport: fixtureTransport(defaultFixtures()) },
    );
    vi.mocked(getIrDocuments).mockResolvedValueOnce({
      ...saved,
      items: saved.items.filter((item) => item.documentType === "news"),
    });
    await showGrid({ ...EMPTY, pageSize: 4 });
    expect(document.querySelector("[data-empty-state]")).not.toBeNull();
    expect(cards()).toHaveLength(0);

    fireEvent.click(screen.getByRole("tab", { name: "News" }));
    expect(document.querySelector("[data-empty-state]")).toBeNull();
    expect(cards().length).toBeGreaterThan(0);
  });
});
