import type { FeatureGridBlock } from "@dilm/shared-types";

import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { routes } from "@/content/fixtures/duniakimia.en";

import { LIFE_AT_PHOTO_FILE } from "./cardImages";
import type { GalleryEntry } from "./registry";

const route = routes.find((candidate) => candidate.path === "/career");
const block = (route?.layout as { blockType: string }[] | undefined)?.find(
  (candidate) => candidate.blockType === "featureGrid",
) as unknown as FeatureGridBlock | undefined;
if (!block) throw new Error("no featureGrid on /career");

const text = (value: string, format: number) => ({
  mode: "normal",
  text: value,
  type: "text",
  style: "",
  detail: 0,
  format,
  version: 1,
});

const lifeAt: FeatureGridBlock = {
  ...block,
  heading: {
    ...block.heading,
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
            format: "",
            indent: 0,
            version: 1,
            direction: "ltr",
            children: [text("More Than Just a ", 0), text("Workplace", 2)],
          },
        ],
      },
    },
  },
  bottomImage: {
    ...(block.bottomImage as object),
    filename: LIFE_AT_PHOTO_FILE,
    sizes: null,
    width: 1204,
    height: 880,
  } as unknown as FeatureGridBlock["bottomImage"],
};

export const featureGridEntries: GalleryEntry[] = [
  {
    id: "career/list/life-at",
    frame: "full",
    render: () => <FeatureGrid block={lifeAt} />,
  },
];
