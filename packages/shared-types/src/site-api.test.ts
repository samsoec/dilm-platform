import { describe, expect, it } from "vitest";

import { siteEndpointPath } from "./site-api";

describe("siteEndpointPath", () => {
  it("encodes spaces as %20 so the signed query matches the sent one", () => {
    const path = siteEndpointPath(
      "posts",
      { tenant: "likutelaga", locale: "en" },
      { q: "citric acid+salt" },
    );
    expect(path).toBe(
      "/api/site/posts?tenant=likutelaga&locale=en&q=citric%20acid%2Bsalt",
    );
    expect(new URL(path, "http://cms.test").searchParams.get("q")).toBe(
      "citric acid+salt",
    );
  });
});
