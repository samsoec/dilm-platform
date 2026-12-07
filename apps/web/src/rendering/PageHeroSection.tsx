import type { PageHeroBlock } from "@dilm/shared-types";

import { PageHero } from "@/components/sections/PageHero";

import type { BlockProps } from "./types";

export function PageHeroSection({ block, context }: BlockProps<PageHeroBlock>) {
  return (
    <PageHero block={block} loose={context.path === "/about-us/our-journey"} />
  );
}
