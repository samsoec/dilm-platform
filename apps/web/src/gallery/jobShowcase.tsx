import type { SiteRoute } from "@dilm/shared-types";

import { routes } from "@/content/fixtures/duniakimia.en";
import { JobShowcaseSection } from "@/rendering/JobShowcaseSection";
import type { Block, RenderContext } from "@/rendering/types";

import { OTHER_OPPORTUNITIES_PHOTO_FILE } from "./cardImages";
import type { GalleryEntry } from "./registry";

type JobRoute = Extract<SiteRoute, { kind: "job" }>;
type Showcase = Extract<Block, { blockType: "jobShowcase" }>;

const route = routes.find((candidate) => candidate.kind === "job") as
  JobRoute | undefined;
if (!route) throw new Error("no job route in the fixtures");

const found = route.layout.find((block) => block.blockType === "jobShowcase");
if (!found) throw new Error("no jobShowcase on the job route");
const showcase = found as Showcase;

const context: RenderContext = {
  tenant: "duniakimia",
  locale: "en",
  kind: "job",
  path: route.path,
  record: route.doc,
  recordType: "job",
  links: route.context.links,
  breadcrumbs: route.context.breadcrumbs,
  publicationPage: null,
  neighbours: null,
  companies: {},
  currentCompanyId: null,
  draft: false,
};

const text = (value: string, format: number) => ({
  mode: "normal",
  text: value,
  type: "text",
  style: "",
  detail: 0,
  format,
  version: 1,
});

const italicTitle = {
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
        children: [
          text("Explore ", 0),
          text("Other", 2),
          text(" Open Positions", 0),
        ],
      },
    ],
  },
} as unknown as Showcase["heading"]["title"];

const block: Showcase = {
  ...showcase,
  heading: { ...showcase.heading, title: italicTitle },
  buttons: showcase.buttons?.map((button) => ({ ...button, style: "light" })),
  appearance: {
    ...showcase.appearance,
    backgroundImage: {
      ...(showcase.appearance.backgroundImage as object),
      filename: OTHER_OPPORTUNITIES_PHOTO_FILE,
      sizes: null,
      width: 3024,
      height: 2016,
    } as unknown as Showcase["appearance"]["backgroundImage"],
  },
};

export const jobShowcaseEntries: GalleryEntry[] = [
  {
    id: "career/detail/other-opportunities",
    frame: "full",
    render: () => <JobShowcaseSection block={block} context={context} />,
  },
];
