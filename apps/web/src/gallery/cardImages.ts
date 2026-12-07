export const COMPANY_LOGO_FILE = "card-company-logo.png";

export const OTHER_CONTACT_LOGO_FILES = {
  1: "contact-logo-indo-acid.png",
  3: "contact-logo-liku-telaga.png",
} as const;

export const LIFE_AT_PHOTO_FILE = "life-at.jpg";

export const MANAGEMENT_SYSTEM_ICONS = [
  "thumbs-up",
  "factory",
  "helmet",
  "speed",
] as const;

export const OTHER_OPPORTUNITIES_PHOTO_FILE = "other-opportunities.jpg";

export const LOCATION_MAP_FILE = "contact-location.png";

export const MANAGEMENT_PHOTO_FILE = "card-management-photo.jpg";

export const CERTIFICATE_LAYOUTS = ["desktop", "mobile"] as const;

export type CertificateLayout = (typeof CERTIFICATE_LAYOUTS)[number];

type Area = { x: number; y: number; width: number; height: number };

const thumb = (x: number, y: number): Area => ({ x, y, width: 80, height: 80 });

export const CERTIFICATE_REGIONS: Record<
  CertificateLayout,
  Record<string, Area>
> = {
  desktop: {
    main: { x: 0, y: 68, width: 560, height: 808 },
    thumb0: thumb(152, 900),
    thumb1: thumb(240, 900),
    thumb2: thumb(328, 900),
  },
  mobile: {
    main: { x: 0, y: 68, width: 350, height: 505 },
    thumb0: thumb(47, 597),
    thumb1: thumb(135, 597),
    thumb2: thumb(223, 597),
  },
};

export function certificateFile(layout: string, region: string): string {
  return `popup-certificate-${layout}-${region}.png`;
}

export const PUBLICATION_PHOTO_FILES: Record<string, string> = {
  "publication-featured.jpg": "seed-duniakimia-publication-featured.jpg",
  "publication-detail-lead.jpg": "seed-duniakimia-publication-detail-lead.jpg",
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, index) => [
      `publication-card-${index + 1}.jpg`,
      `seed-duniakimia-publication-card-${index + 1}.jpg`,
    ]),
  ),
};

export const POST_BODY_PHOTO_REGIONS: Record<string, Area> = {
  "post-cover.png": { x: 360, y: 32, width: 1200, height: 800 },
  "post-body-1.png": { x: 360, y: 1216, width: 760, height: 507 },
  "post-body-2.png": { x: 360, y: 2079, width: 760, height: 507 },
  "post-body-3.png": { x: 360, y: 2941, width: 760, height: 507 },
};

const REPORT_COVER_GRIDS = {
  desktop: { x: 725, y: 402, width: 265, height: 353, stepX: 285, columns: 3 },
  mobile: { x: 20, y: 401, width: 165, height: 220, stepX: 185, columns: 2 },
};

export function reportCoverFile(layout: string, index: number): string {
  return `report-cover-${layout}-${index + 1}.png`;
}

export function reportCoverRegions(
  layout: CertificateLayout,
): Record<string, Area> {
  const { x, y, width, height, stepX, columns } = REPORT_COVER_GRIDS[layout];
  return Object.fromEntries(
    Array.from({ length: 5 }, (_, index) => [
      reportCoverFile(layout, index),
      {
        x: x + (index % columns) * stepX,
        y: y + Math.floor(index / columns) * (height + 20),
        width,
        height,
      },
    ]),
  );
}
