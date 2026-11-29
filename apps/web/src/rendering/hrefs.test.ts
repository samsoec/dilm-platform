import { describe, expect, it } from "vitest";

import { siteHref, sitePath } from "./hrefs";

describe("sitePath", () => {
  it("builds a path the CMS accepts, or nothing", () => {
    expect(sitePath()).toBe("/");
    expect(sitePath(["a", "", "b", ""])).toBe("/a/b");
    expect(sitePath(["a b"])).toBeNull();
    expect(sitePath(["a".repeat(512)])).toBeNull();
  });
});

describe("siteHref", () => {
  it.each([
    ["/", "/id"],
    ["/about#team", "/id/about#team"],
    ["/en/about", "/en/about"],
    ["https://likutelaga.com/career", "https://likutelaga.com/id/career"],
    ["https://likutelaga.com/en/career", "https://likutelaga.com/en/career"],
    ["https://example.org/x", "https://example.org/x"],
  ])("turns %s into %s", (href, expected) => {
    expect(siteHref("id", href)).toBe(expected);
  });
});
