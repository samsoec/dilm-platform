import { describe, expect, it } from "vitest";

import { automaticList, listedCollections } from "./automaticLists";

describe("a post listing", () => {
  const row = { blockType: "postListing", source: "all" };

  it("makes its page follow the company's posts", () => {
    expect(listedCollections([row])).toEqual(["posts"]);
  });

  it("is read per request, not filled into the route", () => {
    expect(automaticList(row)).toBeNull();
  });
});
