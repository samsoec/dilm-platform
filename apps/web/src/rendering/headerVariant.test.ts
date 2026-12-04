import { describe, expect, it } from "vitest";

import { headerVariantFor } from "./headerVariant";
import type { Block } from "./types";

const block = (value: object) => value as Block;

describe("headerVariantFor", () => {
  it("is white without blocks", () => {
    expect(headerVariantFor([])).toBe("white");
  });

  it.each(["pageHero", "publicationHero", "heroCarousel"])(
    "is transparent for a leading %s",
    (blockType) => {
      expect(headerVariantFor([block({ blockType })])).toBe("transparent");
    },
  );

  it.each(["dark", "image"])("is transparent for a %s background", (bg) => {
    const first = block({
      blockType: "richText",
      appearance: { background: bg },
    });
    expect(headerVariantFor([first])).toBe("transparent");
  });

  it.each(["default", "muted"])("is white for a %s background", (bg) => {
    const first = block({
      blockType: "richText",
      appearance: { background: bg },
    });
    expect(headerVariantFor([first])).toBe("white");
  });

  it("looks only at the first block", () => {
    const layout = [
      block({ blockType: "jobDetail" }),
      block({ blockType: "pageHero" }),
    ];
    expect(headerVariantFor(layout)).toBe("white");
  });
});
