import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { PNG } from "pngjs";

import { HERO_IMAGE_FILES } from "../src/gallery/heroImages";
import {
  CERTIFICATE_LAYOUTS,
  CERTIFICATE_REGIONS,
  COMPANY_LOGO_FILE,
  LIFE_AT_PHOTO_FILE,
  LOCATION_MAP_FILE,
  MANAGEMENT_PHOTO_FILE,
  MANAGEMENT_SYSTEM_ICONS,
  OTHER_CONTACT_LOGO_FILES,
  OTHER_OPPORTUNITIES_PHOTO_FILE,
  POST_BODY_PHOTO_REGIONS,
  PUBLICATION_PHOTO_FILES,
  certificateFile,
  reportCoverRegions,
} from "../src/gallery/cardImages";

const LOGO_SOURCE = "brand/logo-dunia-kimia-light-surface.png";
const LOGO_CROP = { x: 0.0749, y: 0, width: 0.8467, height: 0.7212 };
const PHOTO_SOURCE = "images/management-profile.jpg";
const ICON_PAINT = "#292c7b";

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
  for (const file of Object.values(HERO_IMAGE_FILES)) {
    write(`images/${file}`, file, (buffer) => buffer);
  }
  write(`images/${LIFE_AT_PHOTO_FILE}`, LIFE_AT_PHOTO_FILE, (file) => file);
  write(
    `images/${OTHER_OPPORTUNITIES_PHOTO_FILE}`,
    OTHER_OPPORTUNITIES_PHOTO_FILE,
    (file) => file,
  );
  for (const icon of MANAGEMENT_SYSTEM_ICONS) {
    write(`icons/${icon}.svg`, `seed-duniakimia-icon-${icon}.svg`, (file) =>
      Buffer.from(
        file.toString().replaceAll('fill="black"', `fill="${ICON_PAINT}"`),
      ),
    );
  }
  write(`images/${LOCATION_MAP_FILE}`, LOCATION_MAP_FILE, (file) => file);
  write("brand/logo-indo-acid-contact.png", OTHER_CONTACT_LOGO_FILES[1], (f) =>
    cropFraction(f, { x: 0, y: 0, width: 1, height: 0.8 }),
  );
  write(
    "brand/logo-liku-telaga-contact.png",
    OTHER_CONTACT_LOGO_FILES[3],
    (f) => cropFraction(f, { x: 0.06, y: 0, width: 0.88, height: 0.73 }),
  );
  write(PHOTO_SOURCE, MANAGEMENT_PHOTO_FILE, (file) => file);
  for (const [source, target] of Object.entries(PUBLICATION_PHOTO_FILES)) {
    write(`images/${source}`, target, (file) => file);
  }
}

export function cropPixels(
  png: Buffer,
  area: { x: number; y: number; width: number; height: number },
): Buffer {
  const source = PNG.sync.read(png);
  const target = new PNG({ width: area.width, height: area.height });
  PNG.bitblt(source, target, area.x, area.y, area.width, area.height);
  return PNG.sync.write(target);
}

export function writeCertificateImages(
  baselinesDir: string,
  outDir: string,
): void {
  mkdirSync(outDir, { recursive: true });
  for (const layout of CERTIFICATE_LAYOUTS) {
    const file = path.join(baselinesDir, `popup-certificate--${layout}.png`);
    if (!existsSync(file)) continue;
    const baseline = readFileSync(file);
    for (const [region, area] of Object.entries(CERTIFICATE_REGIONS[layout])) {
      writeFileSync(
        path.join(outDir, certificateFile(layout, region)),
        cropPixels(baseline, area),
      );
    }
  }
}

export function writePostBodyImages(
  baselinesDir: string,
  outDir: string,
): void {
  const file = path.join(baselinesDir, "detail--detail-article@1920.png");
  if (!existsSync(file)) return;
  mkdirSync(outDir, { recursive: true });
  const baseline = readFileSync(file);
  for (const [name, area] of Object.entries(POST_BODY_PHOTO_REGIONS)) {
    writeFileSync(path.join(outDir, name), cropPixels(baseline, area));
  }
}

export function writeReportCoverImages(
  baselinesDir: string,
  outDir: string,
): void {
  mkdirSync(outDir, { recursive: true });
  for (const layout of CERTIFICATE_LAYOUTS) {
    const width = layout === "desktop" ? 1920 : 390;
    const file = path.join(
      baselinesDir,
      `reports--investor-content@${width}.png`,
    );
    if (!existsSync(file)) continue;
    const baseline = readFileSync(file);
    for (const [name, area] of Object.entries(reportCoverRegions(layout))) {
      writeFileSync(path.join(outDir, name), cropPixels(baseline, area));
    }
  }
}
