import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { figmaAsset, IMAGE_SLOTS, slotImage } from "./figmaImages";

describe("seed images", () => {
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "seed-images-"));
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  const shape = async (data: Buffer) => {
    const { format, width, height } = await sharp(data).metadata();
    return { format, width, height };
  };

  it("falls back to a placeholder of the slot's size", async () => {
    expect(figmaAsset("life-at", dir)).toBeNull();
    expect(await shape(await slotImage("life-at", dir))).toEqual({
      format: "jpeg",
      width: IMAGE_SLOTS["life-at"].width,
      height: IMAGE_SLOTS["life-at"].height,
    });
  });

  it("gives an exported image the same format and size as the placeholder", async () => {
    const placeholder = await shape(await slotImage("life-at", dir));
    const exported = await sharp({
      create: { width: 90, height: 120, channels: 3, background: "#123456" },
    })
      .png()
      .toBuffer();
    await writeFile(path.join(dir, "life-at.png"), exported);

    const used = await slotImage("life-at", dir);

    expect(await shape(used)).toEqual(placeholder);
    const { channels } = await sharp(used).stats();
    expect(Math.round(channels[2]!.mean / 10)).toBe(Math.round(0x56 / 10));
  });
});
