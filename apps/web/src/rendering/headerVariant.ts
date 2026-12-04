import type { HeaderVariant } from "@/components/shell/SiteHeader";

import type { Block } from "./types";

const HERO_BLOCKS: readonly string[] = [
  "pageHero",
  "publicationHero",
  "heroCarousel",
];

export function headerVariantFor(layout: readonly Block[]): HeaderVariant {
  const first = layout[0] as
    { blockType: string; appearance?: { background?: string } } | undefined;
  if (!first) return "white";
  if (HERO_BLOCKS.includes(first.blockType)) return "transparent";
  const background = first.appearance?.background;
  return background === "dark" || background === "image"
    ? "transparent"
    : "white";
}
