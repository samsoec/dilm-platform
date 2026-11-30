import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { TENANT_SLUGS, type TenantSlug } from "@dilm/shared-types";
import { PNG } from "pngjs";

import {
  brandMarkFile,
  MEMBERSHIP_IMAGE_FILE,
  type BrandSurface,
} from "../src/gallery/brandImages";

const ASSET_NAMES: Record<TenantSlug, string> = {
  indoacid: "indo-acid",
  duniakimia: "dunia-kimia",
  likutelaga: "liku-telaga",
};
const SURFACES: BrandSurface[] = ["default", "invert"];
const DENSITY = 2;
const SAMPLES = 8;

export type Placement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const MEMBERSHIP_BOX = { width: 762, height: 261 };
const MEMBERSHIP_PLACEMENT: Placement = {
  x: -0.2023437 / 0.5953125,
  y: -0.3558011 / 0.2883978,
  width: 1 / 0.5953125,
  height: 1 / 0.2883978,
};

export function readLogoExport(svg: string) {
  const rect = svg.match(
    /<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)" fill="url\(#/,
  );
  const transform = svg.match(/transform="(matrix|scale)\(([^)]+)\)"/);
  const size = svg.match(/<image [^>]*?width="(\d+)" height="(\d+)"/);
  const data = svg.match(/base64,([^"]+)"/);
  if (!rect || !transform || !size || !data) {
    throw new Error("no cropped image in the logo export");
  }
  const values = transform[2]!.trim().split(/[ ,]+/).map(Number);
  const [a, d, e, f] =
    transform[1] === "scale"
      ? [values[0]!, values[1]!, 0, 0]
      : [values[0]!, values[3]!, values[4]!, values[5]!];
  return {
    box: { width: Number(rect[1]), height: Number(rect[2]) },
    placement: {
      x: e,
      y: f,
      width: a * Number(size[1]),
      height: d * Number(size[2]),
    },
    png: Buffer.from(data[1]!, "base64"),
  };
}

export function cropImage(
  png: Buffer,
  box: { width: number; height: number },
  placement: Placement,
): Buffer {
  const source = PNG.sync.read(png);
  const target = new PNG({
    width: box.width * DENSITY,
    height: box.height * DENSITY,
  });
  const toSource = (
    pixel: number,
    pixels: number,
    start: number,
    span: number,
    length: number,
  ) => Math.floor(((pixel / pixels - start) / span) * length);
  for (let y = 0; y < target.height; y += 1) {
    for (let x = 0; x < target.width; x += 1) {
      const sum = [0, 0, 0, 0];
      for (let row = 0; row < SAMPLES; row += 1) {
        const sy = toSource(
          y + (row + 0.5) / SAMPLES,
          target.height,
          placement.y,
          placement.height,
          source.height,
        );
        if (sy < 0 || sy >= source.height) continue;
        for (let column = 0; column < SAMPLES; column += 1) {
          const sx = toSource(
            x + (column + 0.5) / SAMPLES,
            target.width,
            placement.x,
            placement.width,
            source.width,
          );
          if (sx < 0 || sx >= source.width) continue;
          const from = (sy * source.width + sx) * 4;
          const alpha = source.data[from + 3]!;
          for (let channel = 0; channel < 3; channel += 1) {
            sum[channel]! += source.data[from + channel]! * alpha;
          }
          sum[3]! += alpha;
        }
      }
      const to = (y * target.width + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        target.data[to + channel] = sum[3]
          ? Math.round(sum[channel]! / sum[3])
          : 0;
      }
      target.data[to + 3] = Math.round(sum[3]! / SAMPLES ** 2);
    }
  }
  return PNG.sync.write(target);
}

export function writeBrandImages(assetsDir: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  const write = (
    source: string,
    target: string,
    convert: (file: Buffer) => Buffer,
  ) => {
    const file = path.join(assetsDir, source);
    if (!existsSync(file)) return;
    writeFileSync(path.join(outDir, target), convert(readFileSync(file)));
  };
  for (const company of TENANT_SLUGS) {
    for (const surface of SURFACES) {
      write(
        `logo-${surface}-${ASSET_NAMES[company]}.svg`,
        brandMarkFile(company, surface),
        (file) => {
          const { png, box, placement } = readLogoExport(file.toString("utf8"));
          return cropImage(png, box, placement);
        },
      );
    }
  }
  write("membership-image-default.png", MEMBERSHIP_IMAGE_FILE, (file) =>
    cropImage(file, MEMBERSHIP_BOX, MEMBERSHIP_PLACEMENT),
  );
}
