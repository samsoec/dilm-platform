import type { DataTableBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { routes } from "@/content/fixtures/duniakimia.en";

import { DataTables } from "./DataTables";

afterEach(cleanup);

function fixtureBlock(tab: string): DataTableBlock {
  const route = routes.find(
    (candidate) => candidate.path === `/investor-relations/${tab}`,
  );
  const layout = (route?.layout ?? []) as unknown as { blockType: string }[];
  const block = layout.find(({ blockType }) => blockType === "dataTable");
  if (!block) throw new Error(`no dataTable on the ${tab} fixture`);
  return block as DataTableBlock;
}

describe("DataTables", () => {
  it.each([
    ["financial-highlights", 3],
    ["dividend", 1],
    ["bonds", 1],
    ["stocks", 2],
    ["shareholders", 1],
  ])("renders the saved %s tables with a name each", (tab, count) => {
    render(<DataTables block={fixtureBlock(tab)} />);
    const tables = screen.getAllByRole("table");
    expect(tables).toHaveLength(count);
    for (const table of tables) {
      expect(
        table.getAttribute("aria-label") ??
          table.getAttribute("aria-labelledby"),
      ).toBeTruthy();
      expect(table.closest("[data-reveal]")).not.toBeNull();
      expect(table.closest(".overflow-x-auto")).not.toBeNull();
    }
  });

  it("marks column and row headers, leaving a blank corner unannounced", () => {
    render(<DataTables block={fixtureBlock("financial-highlights")} />);
    const table = screen.getByRole("table", {
      name: "Consolidated Income Statement",
    });
    expect(
      [...table.querySelectorAll("thead th")].map((cell) => [
        cell.textContent,
        cell.getAttribute("scope"),
      ]),
    ).toEqual(
      ["2025", "2024", "2023", "2022", "2021"].map((year) => [year, "col"]),
    );
    expect(table.querySelectorAll("thead td")).toHaveLength(1);
    const revenue = table.querySelector("tbody tr th");
    expect(revenue?.textContent).toBe("Revenue");
    expect(revenue?.getAttribute("scope")).toBe("row");
  });

  it("keeps the line break of a two-line row label", () => {
    const { container } = render(
      <DataTables block={fixtureBlock("dividend")} />,
    );
    const labels = [...container.querySelectorAll("tbody th")].map(
      (cell) => cell.textContent,
    );
    expect(labels).toContain("2022\nInterim");
  });

  it("moves a short total row's label next to its figures", () => {
    const { container } = render(
      <DataTables block={fixtureBlock("shareholders")} />,
    );
    expect(
      [...container.querySelectorAll("tfoot tr > *")].map((cell) =>
        cell.textContent?.trim(),
      ),
    ).toEqual(["", "Total", "1,000,000,000", "100%"]);
    expect(container.querySelector("tfoot th")?.getAttribute("scope")).toBe(
      "row",
    );
  });
});
