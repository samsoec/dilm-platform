import type { FeatureGridBlock } from "@dilm/shared-types";

import { routes } from "@/content/fixtures/duniakimia.en";
import { FeatureGridSection } from "@/rendering/FeatureGridSection";
import type { RenderContext } from "@/rendering/types";

import {
  MANAGEMENT_SYSTEM_ICONS,
  MANAGEMENT_SYSTEM_PHOTO_FILES,
} from "./cardImages";
import type { GalleryEntry } from "./registry";

const PATH = "/about-us/management-system";

const route = routes.find((candidate) => candidate.path === PATH);
const blocks = ((route?.layout ?? []) as unknown as FeatureGridBlock[]).filter(
  (block) => (block.blockType as string) === "featureGrid",
);

const context = {
  locale: "en",
  links: route?.context.links,
} as RenderContext;

function image(
  filename: string,
  width: number,
  height: number,
): NonNullable<FeatureGridBlock["topImage"]> {
  return {
    id: 0,
    alt: "",
    filename,
    width,
    height,
  } as unknown as NonNullable<FeatureGridBlock["topImage"]>;
}

function section(
  index: number,
  patch: (block: FeatureGridBlock) => Partial<FeatureGridBlock> = () => ({}),
) {
  return function Section() {
    const block = blocks[index];
    if (!block) throw new Error(`no featureGrid ${index} on ${PATH}`);
    return (
      <FeatureGridSection
        block={{ ...block, ...patch(block) }}
        context={context}
      />
    );
  };
}

const Approach = section(0, (block) => ({
  items: block.items.map((item, index) => ({
    ...item,
    icon: image(`management-${MANAGEMENT_SYSTEM_ICONS[index]}.svg`, 32, 32),
  })),
}));

const Commitment = section(1, () => ({
  topImage: image(MANAGEMENT_SYSTEM_PHOTO_FILES.commitment, 1200, 800),
}));

const Principles = section(2);

const Improvement = section(3, (block) => ({
  appearance: {
    ...block.appearance,
    backgroundImage: image(
      MANAGEMENT_SYSTEM_PHOTO_FILES.improvement,
      1920,
      1009,
    ),
  },
}));

export const managementSystemEntries: GalleryEntry[] = [
  ["approach", Approach] as const,
  ["commitment", Commitment] as const,
  ["principles", Principles] as const,
  ["continuous-improvement", Improvement] as const,
].map(([name, Section]) => ({
  id: `about-us-management/management/management-system-${name}`,
  frame: "full",
  render: () => <Section />,
}));
