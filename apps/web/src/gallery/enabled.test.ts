import { describe, expect, it } from "vitest";

import { designCheckMode, UI_GALLERY_ENV } from "./enabled";

describe("designCheckMode", () => {
  it("is on only for a non-production server running the gallery", () => {
    const on = { [UI_GALLERY_ENV]: "1" };
    expect(designCheckMode(on)).toBe(true);
    expect(designCheckMode({ ...on, SITE_STAGE: "production" })).toBe(false);
    expect(designCheckMode({ NODE_ENV: "development" })).toBe(false);
  });
});
