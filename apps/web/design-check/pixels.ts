import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

import type { Box } from "./types";

export const MAX_DIFF_RATIO = 0.005;
const MASK_BLEED = 1;
const SHADOW_OFFSET_Y = 2;

export function isUndersized(
  baseline: { width: number; height: number },
  box: Box,
): boolean {
  return (
    baseline.width < Math.round(box[2]) || baseline.height < Math.round(box[3])
  );
}

export function baselineRegion(
  baseline: { width: number; height: number },
  box: Box,
  shadowed = false,
): { margin: number; marginTop: number; width: number; height: number } | null {
  const width = Math.round(box[2]);
  const height = Math.round(box[3]);
  const extraWidth = baseline.width - width;
  const extraHeight = baseline.height - height;
  if (isUndersized(baseline, box)) return null;
  if (extraWidth === extraHeight && extraWidth >= 4) {
    if (extraWidth % 2 !== 0) return null;
    return {
      margin: extraWidth / 2,
      marginTop: extraWidth / 2 - (shadowed ? SHADOW_OFFSET_Y : 0),
      width: baseline.width,
      height: baseline.height,
    };
  }
  return { margin: 0, marginTop: 0, width, height };
}

export function crop(image: PNG, width: number, height: number): PNG {
  const result = new PNG({ width, height });
  PNG.bitblt(image, result, 0, 0, width, height, 0, 0);
  return result;
}

export function overBackdrop(actual: PNG, expected: PNG): PNG {
  const { width, height } = actual;
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const corner = corners.find((index) => actual.data[index * 4 + 3] === 0);
  if (corner === undefined) return actual;
  const backdrop = expected.data.subarray(corner * 4, corner * 4 + 4);
  if (backdrop[3] !== 255) return actual;
  const result = new PNG({ width, height });
  for (let offset = 0; offset < actual.data.length; offset += 4) {
    const alpha = actual.data[offset + 3]! / 255;
    for (let channel = 0; channel < 3; channel += 1) {
      result.data[offset + channel] = Math.round(
        actual.data[offset + channel]! * alpha +
          backdrop[channel]! * (1 - alpha),
      );
    }
    result.data[offset + 3] = 255;
  }
  return result;
}

export function diffImages(
  expected: PNG,
  actual: PNG,
  masks: Box[],
): { ratio: number; differing: number; compared: number; diff: PNG } {
  const { width, height } = expected;
  if (actual.width !== width || actual.height !== height) {
    throw new Error(
      `capture is ${actual.width}x${actual.height}, baseline region is ${width}x${height}`,
    );
  }
  const left = crop(expected, width, height);
  const right = crop(actual, width, height);
  const masked = new Uint8Array(width * height);
  for (const [x, y, w, h] of masks) {
    const x0 = Math.max(0, Math.floor(x - MASK_BLEED));
    const y0 = Math.max(0, Math.floor(y - MASK_BLEED));
    const x1 = Math.min(width, Math.ceil(x + w + MASK_BLEED));
    const y1 = Math.min(height, Math.ceil(y + h + MASK_BLEED));
    for (let row = y0; row < y1; row += 1) {
      for (let column = x0; column < x1; column += 1) {
        masked[row * width + column] = 1;
      }
    }
  }
  let excluded = 0;
  masked.forEach((flag, index) => {
    if (!flag) return;
    excluded += 1;
    left.data.fill(0, index * 4, index * 4 + 4);
    right.data.fill(0, index * 4, index * 4 + 4);
  });
  const diff = new PNG({ width, height });
  const differing = pixelmatch(
    left.data,
    right.data,
    diff.data,
    width,
    height,
    { threshold: 0.1 },
  );
  const compared = width * height - excluded;
  return {
    differing,
    compared,
    ratio: compared === 0 ? 0 : differing / compared,
    diff,
  };
}
