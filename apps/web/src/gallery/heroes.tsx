import type { PageHeroBlock } from "@dilm/shared-types";

import { PageHero } from "@/components/sections/PageHero";
import { routes } from "@/content/fixtures/duniakimia.en";

import { HERO_IMAGE_FILES } from "./heroImages";
import type { GalleryEntry } from "./registry";
import { GalleryHeader } from "./shell";

function heroOf(
  path: string,
  file: (typeof HERO_IMAGE_FILES)[keyof typeof HERO_IMAGE_FILES],
): PageHeroBlock {
  const route = routes.find((candidate) => candidate.path === path);
  const block = (route?.layout as { blockType: string }[] | undefined)?.find(
    (candidate) => candidate.blockType === "pageHero",
  );
  if (!block) throw new Error(`no pageHero on ${path}`);
  const hero = block as unknown as PageHeroBlock;
  return {
    ...hero,
    backgroundImage: {
      ...(hero.backgroundImage as object),
      filename: file,
      sizes: null,
      width: 1920,
      height: 438,
    } as unknown as PageHeroBlock["backgroundImage"],
  };
}

function WithHeader({
  block,
  loose = false,
}: {
  block: PageHeroBlock;
  loose?: boolean;
}) {
  return (
    <div className="relative">
      <PageHero block={block} loose={loose} />
      <div className="hidden min-[90rem]:contents">
        <GalleryHeader variant="transparent" />
      </div>
    </div>
  );
}

export const heroEntries: GalleryEntry[] = [
  {
    id: "contact-us/contact-us/hero",
    frame: "full",
    render: () => (
      <WithHeader
        loose
        block={heroOf("/contact-us", HERO_IMAGE_FILES["contact-us"])}
      />
    ),
  },
  {
    id: "career/list/hero",
    frame: "full",
    render: () => (
      <WithHeader block={heroOf("/career", HERO_IMAGE_FILES.career)} />
    ),
  },
];
