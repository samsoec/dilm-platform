import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { TENANT_SLUGS, type TenantSlug } from "@dilm/shared-types";
import type { Payload } from "payload";
import sharp from "sharp";

type Slot = {
  width: number;
  height: number;
  alt: string;
  crop?: { top: number; height: number };
};

const card = (number: number): Slot => ({
  width: 760,
  height: 507,
  alt: `Publication photo ${number}`,
});

export const IMAGE_SLOTS = {
  "hero-publication": { width: 1920, height: 624, alt: "Publications banner" },
  "hero-career": { width: 1920, height: 438, alt: "Career banner" },
  "life-at": {
    width: 1200,
    height: 480,
    alt: "Life at our company",
    crop: { top: 0.16047878563404083, height: 0.5472727417945862 },
  },
  "other-opportunities": {
    width: 1920,
    height: 665,
    alt: "Open positions background",
  },
  "hero-investor": { width: 1920, height: 438, alt: "Investor banner" },
  "hero-contact": { width: 1920, height: 438, alt: "Contact us banner" },
  "publication-featured": {
    width: 760,
    height: 507,
    alt: "Highlighted publication photo",
  },
  "publication-detail-lead": {
    width: 1200,
    height: 800,
    alt: "Publication lead photo",
  },
  "publication-card-1": card(1),
  "publication-card-2": card(2),
  "publication-card-3": card(3),
  "publication-card-4": card(4),
  "publication-card-5": card(5),
  "publication-card-6": card(6),
  "publication-card-7": card(7),
  "publication-card-8": card(8),
  "publication-card-9": card(9),
  "publication-card-10": card(10),
} satisfies Record<string, Slot>;

export type ImageSlot = keyof typeof IMAGE_SLOTS;

export type SlotImages = Record<ImageSlot, number>;

const EXTENSIONS = ["jpg", "png", "webp"];

const here = path.dirname(fileURLToPath(import.meta.url));

export function figmaAssetsDir(
  env: Record<string, string | undefined> = process.env,
): string {
  return env.FIGMA_ASSETS_DIR
    ? path.resolve(env.FIGMA_ASSETS_DIR)
    : path.resolve(here, "../../../../docs/design/figma/assets/images");
}

export function figmaAsset(slot: ImageSlot, dir = figmaAssetsDir()) {
  return (
    EXTENSIONS.map((extension) => path.join(dir, `${slot}.${extension}`)).find(
      (file) => existsSync(file),
    ) ?? null
  );
}

export async function slotImage(
  slot: ImageSlot,
  dir = figmaAssetsDir(),
): Promise<Buffer> {
  const { width, height, crop }: Slot = IMAGE_SLOTS[slot];
  const source = figmaAsset(slot, dir);
  if (!source) {
    return sharp({
      create: {
        width,
        height,
        channels: 3,
        background: { r: 217, g: 221, b: 227 },
      },
    })
      .jpeg()
      .toBuffer();
  }
  let image = sharp(source);
  if (crop) {
    const size = await image.metadata();
    image = image.extract({
      left: 0,
      top: Math.round(crop.top * size.height),
      width: size.width,
      height: Math.round(crop.height * size.height),
    });
  }
  return image
    .resize(width, height, { fit: "cover" })
    .jpeg({ quality: 88 })
    .toBuffer();
}

export const slotFilename = (tenant: TenantSlug, slot: ImageSlot) =>
  `seed-${tenant}-${slot}.jpg`;

export async function ensureSlotImages(
  payload: Payload,
  tenants: Record<TenantSlug, number>,
  outcomes: Record<string, "created" | "skipped">,
): Promise<Record<TenantSlug, SlotImages>> {
  const images = {} as Record<TenantSlug, SlotImages>;
  const buffers = new Map<ImageSlot, Buffer>();
  for (const tenant of TENANT_SLUGS) {
    images[tenant] = {} as SlotImages;
    for (const slot of Object.keys(IMAGE_SLOTS) as ImageSlot[]) {
      const name = slotFilename(tenant, slot);
      const label = `media:${tenant}:${slot}`;
      const { docs } = await payload.find({
        collection: "media",
        where: {
          and: [
            { filename: { equals: name } },
            { tenant: { equals: tenants[tenant] } },
          ],
        },
        limit: 1,
        depth: 0,
        pagination: false,
        trash: true,
      });
      if (docs[0]) {
        images[tenant][slot] = docs[0].id;
        outcomes[label] = "skipped";
        continue;
      }
      const data = buffers.get(slot) ?? (await slotImage(slot));
      buffers.set(slot, data);
      const created = await payload.create({
        collection: "media",
        depth: 0,
        data: { alt: IMAGE_SLOTS[slot].alt, tenant: tenants[tenant] },
        file: { data, mimetype: "image/jpeg", name, size: data.length },
      });
      images[tenant][slot] = created.id;
      outcomes[label] = "created";
    }
  }
  return images;
}
