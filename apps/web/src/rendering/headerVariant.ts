import type { HeaderVariant } from "@/components/shell/SiteHeader";

import type { Block } from "./types";

const HERO_BLOCKS: readonly string[] = [
  "pageHero",
  "publicationHero",
  "heroCarousel",
];

export function isHeroBlock(block: { blockType: string }): boolean {
  return HERO_BLOCKS.includes(block.blockType);
}

export function headerVariantFor(layout: readonly Block[]): HeaderVariant {
  const first = layout[0] as
    { blockType: string; appearance?: { background?: string } } | undefined;
  if (!first) return "white";
  if (isHeroBlock(first)) return "transparent";
  const background = first.appearance?.background;
  return background === "dark" || background === "image"
    ? "transparent"
    : "white";
}

const RESERVES_TOP_BLOCKS: readonly string[] = ["articleHeader", "recordHero"];

export function needsNavbarSpacer(layout: readonly Block[]): boolean {
  if (headerVariantFor(layout) !== "white") return false;
  const first = layout[0];
  return !first || !RESERVES_TOP_BLOCKS.includes(first.blockType);
}
