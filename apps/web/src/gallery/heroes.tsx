import type { PageHeroBlock, PublicationHeroBlock } from "@dilm/shared-types";

import { PageHero } from "@/components/sections/PageHero";
import { PublicationHero } from "@/components/sections/PublicationHero";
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

const journeyHero: PageHeroBlock = {
  blockType: "pageHero",
  backgroundImage: {
    alt: "",
    filename: HERO_IMAGE_FILES["our-journey"],
    width: 1920,
    height: 438,
  } as unknown as PageHeroBlock["backgroundImage"],
  heading: {
    eyebrow: "Our Journey",
    title: {
      root: {
        type: "root",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        children: [
          {
            type: "paragraph",
            version: 1,
            children: [
              {
                type: "text",
                version: 1,
                format: 0,
                text: "Growing With Every ",
              },
              { type: "text", version: 1, format: 2, text: "Milestone" },
            ],
          },
        ],
      },
    },
    description:
      "From where we started to where we are today, our journey is shaped by the people, partnerships, and milestones that continue to move us forward.",
    align: "center",
  },
};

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

const publicationRoute = routes.find(
  (candidate) => candidate.path === "/publication",
);

function publicationHero(): PublicationHeroBlock {
  const block = (
    publicationRoute?.layout as { blockType: string }[] | undefined
  )?.find((candidate) => candidate.blockType === "publicationHero");
  if (!block) throw new Error("no publicationHero on /publication");
  const hero = block as unknown as PublicationHeroBlock;
  return {
    ...hero,
    backgroundImage: {
      ...(hero.backgroundImage as object),
      filename: HERO_IMAGE_FILES.publication,
      sizes: null,
      width: 1920,
      height: 624,
    } as unknown as PublicationHeroBlock["backgroundImage"],
  };
}

function PublicationWithHeader({ query }: { query?: string }) {
  const block = publicationHero();
  const tabs = [
    { label: block.allLabel ?? "", href: "/publication", active: true },
    ...(block.categories ?? []).flatMap((category) =>
      typeof category === "object"
        ? [{ label: category.name ?? "", href: "#", active: false }]
        : [],
    ),
  ];
  return (
    <div className="relative">
      <PublicationHero
        block={block}
        tabs={tabs}
        searchAction="/publication"
        {...(query ? { query } : {})}
      />
      <div className="hidden min-[90rem]:contents">
        <GalleryHeader variant="transparent" />
      </div>
    </div>
  );
}

const INVESTOR_TABS = [
  ["investor-information", "investor-information"],
  ["financial-highlights", "financial-highlights"],
  ["dividend", "dividend"],
  ["bonds", "bonds"],
  ["stocks", "stocks"],
  ["shareholders", "shareholders"],
  ["reports", "reports"],
  ["investor-relations", "contact"],
] as const;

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
  {
    id: "about-us-journey/journey/hero",
    frame: "full",
    render: () => <WithHeader loose block={journeyHero} />,
  },
  ...INVESTOR_TABS.map(([view, slug]): GalleryEntry => ({
    id: `investor/${view}/hero`,
    frame: "full",
    render: () => (
      <WithHeader
        block={heroOf(`/investor-relations/${slug}`, HERO_IMAGE_FILES.investor)}
      />
    ),
  })),
  {
    id: "about-us-management/management/hero",
    frame: "full",
    render: () => (
      <WithHeader
        loose
        block={heroOf(
          "/about-us/management-system",
          HERO_IMAGE_FILES.management,
        )}
      />
    ),
  },
  {
    id: "publication/list/hero",
    frame: "full",
    render: () => <PublicationWithHeader />,
  },
  {
    id: "publication/search-results/hero",
    frame: "full",
    render: () => (
      <PublicationWithHeader query="Search stories, insights, and company updates" />
    ),
  },
  {
    id: "publication/search-no-results/hero",
    frame: "full",
    render: () => (
      <PublicationWithHeader query="Search stories, insights, and company updates" />
    ),
  },
];
