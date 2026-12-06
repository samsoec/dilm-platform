import { describe, expect, it } from "vitest";

import { resolveIrPageSize } from "./ir-documents";

describe("resolveIrPageSize", () => {
  it("uses 5 for the list and 12 for the grid when nothing is stored", () => {
    expect(resolveIrPageSize("list", null)).toBe(5);
    expect(resolveIrPageSize(undefined, undefined)).toBe(5);
    expect(resolveIrPageSize("grid", null)).toBe(12);
  });

  it("keeps a stored page size", () => {
    expect(resolveIrPageSize("grid", 8)).toBe(8);
  });
});
