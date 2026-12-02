import { describe, expect, it } from "vitest";

import { tabItemClasses } from "./classes";

describe("tabItemClasses", () => {
  it("paints the selected tab brand and the others plain", () => {
    expect(tabItemClasses(true)).toContain("bg-surface-brand");
    expect(tabItemClasses(false)).not.toContain("bg-surface-brand ");
    expect(tabItemClasses(false)).toContain("hover:bg-surface-brand-subtle");
  });
});
