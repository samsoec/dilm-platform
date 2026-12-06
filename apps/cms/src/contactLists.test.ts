import { describe, expect, it } from "vitest";

import { contactValues } from "./contactLists";

describe("contactValues", () => {
  it("returns the listed values in order, trimmed", () => {
    expect(
      contactValues([{ value: " a " }, { value: "" }, { value: "b" }]),
    ).toEqual(["a", "b"]);
  });

  it("is empty when nothing is set", () => {
    expect(contactValues(null)).toEqual([]);
  });
});
