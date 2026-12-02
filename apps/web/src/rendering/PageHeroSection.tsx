import type { PageHeroBlock } from "@dilm/shared-types";

import { PageHero } from "@/components/sections/PageHero";

import type { BlockProps } from "./types";

export function PageHeroSection({ block }: BlockProps<PageHeroBlock>) {
  return <PageHero block={block} />;
}
