import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";

import { cropImage, readLogoExport } from "./brandImages";

function solidThenClear(): Buffer {
  const png = new PNG({ width: 4, height: 2 });
  for (let index = 0; index < 8; index += 1) {
    png.data.set([200, 0, 0, index % 4 < 2 ? 255 : 0], index * 4);
  }
  return PNG.sync.write(png);
}

describe("brand images", () => {
  it("places the part of the artwork the design shows, at 2x", () => {
    const cropped = PNG.sync.read(
      cropImage(
        solidThenClear(),
        { width: 1, height: 1 },
        { x: -1, y: 0, width: 2, height: 1 },
      ),
    );
    expect([cropped.width, cropped.height]).toEqual([2, 2]);
    expect([...cropped.data.subarray(0, 4)]).toEqual([0, 0, 0, 0]);
    const left = PNG.sync.read(
      cropImage(
        solidThenClear(),
        { width: 1, height: 1 },
        { x: 0, y: 0, width: 2, height: 1 },
      ),
    );
    expect([...left.data.subarray(0, 4)]).toEqual([200, 0, 0, 255]);
  });

  it("reads the box, placement and image from a logo export", () => {
    const logo = readLogoExport(
      '<svg><rect x="1" y="2" width="10" height="20" fill="url(#p)"/><use transform="matrix(0.5 0 0 0.25 -0.1 0)"/><image width="4" height="8" href="data:image/png;base64,aGk="/></svg>',
    );
    expect(logo.box).toEqual({ width: 10, height: 20 });
    expect(logo.placement).toEqual({ x: -0.1, y: 0, width: 2, height: 2 });
    expect(logo.png.toString()).toBe("hi");
  });
});
