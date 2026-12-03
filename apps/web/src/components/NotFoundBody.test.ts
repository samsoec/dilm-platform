import { describe, expect, it } from "vitest";

import { CMS_BUTTON_APPEARANCE } from "@/components/Button";
import { NOT_FOUND_BUTTON_APPEARANCE } from "@/components/NotFoundBody";

describe("NOT_FOUND_BUTTON_APPEARANCE", () => {
  it("draws the text style as the padded tertiary button", () => {
    expect(NOT_FOUND_BUTTON_APPEARANCE.text).toEqual({
      kind: "tertiary",
      variant: "invert",
    });
  });

  it("leaves the other styles as the shared CMS appearance", () => {
    expect(NOT_FOUND_BUTTON_APPEARANCE.primary).toEqual(
      CMS_BUTTON_APPEARANCE.primary,
    );
    expect(NOT_FOUND_BUTTON_APPEARANCE.light).toEqual(
      CMS_BUTTON_APPEARANCE.light,
    );
  });
});
