import { describe, expect, it } from "vitest";

import { contactValues } from "./contactLists";

describe("contactValues", () => {
  it("returns the listed values in order, trimmed", () => {
    expect(
      contactValues([{ value: " a " }, { value: "" }, { value: "b" }], "old"),
    ).toEqual(["a", "b"]);
  });

  it("falls back to the legacy single value", () => {
    expect(contactValues([], " old ")).toEqual(["old"]);
    expect(contactValues(undefined, "old")).toEqual(["old"]);
  });

  it("is empty when nothing is set", () => {
    expect(contactValues(null, " ")).toEqual([]);
  });
});
