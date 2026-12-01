import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { PNG } from "pngjs";

import {
  COMPANY_LOGO_FILE,
  MANAGEMENT_PHOTO_FILE,
} from "../src/gallery/cardImages";

const LOGO_SOURCE = "brand/logo-dunia-kimia-light-surface.png";
const LOGO_CROP = { x: 0.0749, y: 0, width: 0.8467, height: 0.7212 };
const PHOTO_SOURCE = "images/management-profile.jpg";

export function cropFraction(png: Buffer, area: typeof LOGO_CROP): Buffer {
  const source = PNG.sync.read(png);
  const target = new PNG({
    width: Math.round(area.width * source.width),
    height: Math.round(area.height * source.height),
  });
  PNG.bitblt(
    source,
    target,
    Math.round(area.x * source.width),
    Math.round(area.y * source.height),
    target.width,
    target.height,
  );
  return PNG.sync.write(target);
}

export function writeCardImages(assetsDir: string, outDir: string): void {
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
  write(LOGO_SOURCE, COMPANY_LOGO_FILE, (file) =>
    cropFraction(file, LOGO_CROP),
  );
  write(PHOTO_SOURCE, MANAGEMENT_PHOTO_FILE, (file) => file);
}
