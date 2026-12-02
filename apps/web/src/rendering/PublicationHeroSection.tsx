import type { PublicationHeroBlock } from "@dilm/shared-types";

import { PublicationHero } from "@/components/sections/PublicationHero";

import { publicationTabs } from "./publicationTabs";
import type { BlockProps } from "./types";

export function PublicationHeroSection({
  block,
  context,
}: BlockProps<PublicationHeroBlock>) {
  const { tabs, searchAction } = publicationTabs(block, context);
  return (
    <PublicationHero
      block={block}
      tabs={tabs}
      searchAction={searchAction}
      query={context.query?.q}
    />
  );
}
