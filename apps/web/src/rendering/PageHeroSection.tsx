import type { PageHeroBlock } from "@dilm/shared-types";

import { PageHero } from "@/components/sections/PageHero";

import type { BlockProps } from "./types";

const LOOSE_HERO_PATHS = new Set([
  "/about-us/management-system",
  "/about-us/our-journey",
  "/contact-us",
]);

export function PageHeroSection({ block, context }: BlockProps<PageHeroBlock>) {
  return <PageHero block={block} loose={LOOSE_HERO_PATHS.has(context.path)} />;
}
