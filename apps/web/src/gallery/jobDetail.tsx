import type { SiteRoute } from "@dilm/shared-types";

import { routes } from "@/content/fixtures/duniakimia.en";
import type { ConsentRoot } from "@/components/sections/ConsentText";
import { JobAbout } from "@/components/sections/JobAbout";
import {
  JobApplicationForm,
  type JobApplicationFormProps,
} from "@/components/sections/JobApplicationForm";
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

const foundAbout = route.layout.find(
  (block) => block.blockType === "jobDetail",
);
if (!foundAbout) throw new Error("no jobDetail on the job route");
const about = foundAbout as Extract<Block, { blockType: "jobDetail" }>;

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
          { type: "text", version: 1, text: "Make an Impact in ", format: 0 },
          { type: "text", version: 1, text: "This Role", format: 2 },
        ],
      },
    ],
  },
} as unknown as typeof about.heading.title;

const aboutBlock: typeof about = {
  ...about,
  heading: { ...about.heading, title: italicTitle },
};

const FILLED = {
  fullName: "Sari Wijaya",
  email: "sari@contoh.co.id",
  phone: "+62 812 3456 7890",
  coverLetter: "I have six years of process engineering experience.",
  consent: true,
  trap: "",
};

const STATES: [string, NonNullable<JobApplicationFormProps["initial"]>][] = [
  [
    "invalid",
    {
      status: "invalid",
      values: { ...FILLED, email: "sari@", consent: false },
      fileName: "cv.pdf",
      problems: {
        email: "invalidEmail",
        consent: "consentRequired",
      },
    },
  ],
  [
    "invalid-file",
    {
      status: "invalid",
      values: FILLED,
      problems: { file: "required" },
    },
  ],
  [
    "uploading",
    { status: "uploading", values: FILLED, fileName: "cv.pdf", percent: 45 },
  ],
  [
    "submitting",
    { status: "submitting", values: FILLED, fileName: "cv.pdf", percent: 100 },
  ],
  ["success", { status: "success" }],
  ["error", { status: "error", values: FILLED, fileName: "cv.pdf" }],
];

function About({ initial }: { initial?: JobApplicationFormProps["initial"] }) {
  const record = context.record as { id?: number; body?: unknown };
  const { form } = aboutBlock;
  return (
    <JobAbout
      heading={aboutBlock.heading}
      body={record.body}
      apply={form}
      form={
        <JobApplicationForm
          locale="en"
          jobId={record.id ?? null}
          fields={form.fields}
          consentText={form.consentText as ConsentRoot | null}
          policyVersion={form.privacyPolicyVersion ?? ""}
          submitLabel={form.submitLabel ?? ""}
          uploadLabel="Upload File"
          successMessage={form.successMessage ?? ""}
          errorMessage={form.errorMessage ?? ""}
          messages={form.messages ?? {}}
          initial={initial}
        />
      }
    />
  );
}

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
  {
    id: "career/detail/about-role",
    frame: "full",
    render: () => <About />,
  },
  ...STATES.map(([state, initial]): GalleryEntry => ({
    id: `career/detail/about-role/${state}`,
    frame: "full",
    render: () => <About initial={initial} />,
  })),
];
