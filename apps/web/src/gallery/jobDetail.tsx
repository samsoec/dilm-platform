import type { SiteRoute } from "@dilm/shared-types";

import { routes } from "@/content/fixtures/duniakimia.en";
import { RecordHeroSection } from "@/rendering/RecordHeroSection";
import type { Block, RenderContext } from "@/rendering/types";

import type { GalleryEntry } from "./registry";

type JobRoute = Extract<SiteRoute, { kind: "job" }>;

const route = routes.find((candidate) => candidate.kind === "job") as
  JobRoute | undefined;
if (!route) throw new Error("no job route in the fixtures");

const found = route.layout.find((block) => block.blockType === "recordHero");
if (!found) throw new Error("no recordHero on the job route");
const hero = found as Extract<Block, { blockType: "recordHero" }>;

const context: RenderContext = {
  tenant: "duniakimia",
  locale: "en",
  kind: "job",
  path: route.path,
  record: {
    ...route.doc,
    jobType: "Fulltime",
  } as unknown as RenderContext["record"],
  recordType: "job",
  links: route.context.links,
  breadcrumbs: route.context.breadcrumbs,
  publicationPage: null,
  neighbours: null,
  companies: {},
  currentCompanyId: null,
  draft: false,
};

export const jobDetailEntries: GalleryEntry[] = [
  {
    id: "career/detail/hero-detail-career",
    frame: "full",
    render: () => (
      <RecordHeroSection
        block={{ ...hero, currentLabel: "Detail Career" }}
        context={context}
      />
    ),
  },
];
