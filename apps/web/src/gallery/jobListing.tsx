import type { Job } from "@dilm/shared-types";

import { JobListing } from "@/components/sections/JobListing";
import { JobListingHeading } from "@/components/sections/JobListingHeading";
import { routes } from "@/content/fixtures/duniakimia.en";
import { jobCards, type JobListingSiteBlock } from "@/rendering/jobListing";

import type { GalleryEntry } from "./registry";

const route = routes.find((candidate) => candidate.path === "/career");
const found = (route?.layout as { blockType: string }[] | undefined)?.find(
  (candidate) => candidate.blockType === "jobListing",
) as unknown as JobListingSiteBlock | undefined;
if (!found) throw new Error("no jobListing on /career");
const block: JobListingSiteBlock = found;

const text = (value: string, format: number) => ({
  mode: "normal",
  text: value,
  type: "text",
  style: "",
  detail: 0,
  format,
  version: 1,
});

const heading: JobListingSiteBlock["heading"] = {
  ...block.heading,
  align: "left",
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
          children: [text("Find Your ", 0), text("Next Opportunity", 2)],
        },
      ],
    },
  },
};

const many: Job[] = Array.from({ length: 100 }, (_, index) => ({
  ...block.items[index % block.items.length]!,
  id: index + 1,
  path: `/career/process-engineer-${index + 1}`,
}));

function Listing({ jobs }: { jobs: Job[] }) {
  return (
    <div className="max-layout:[&_ul>li:nth-of-type(n+8)]:hidden">
      <JobListing
        locale="en"
        path="/career"
        heading={<JobListingHeading heading={heading} />}
        jobs={jobCards(jobs, "en")}
        filters={{
          search: true,
          department: true,
          location: true,
          jobType: true,
        }}
        searchPlaceholder={block.searchPlaceholder ?? ""}
        noMatch={{
          title: "No positions match your search",
          description:
            "Try different keywords or reset the filters to see all openings.",
          resetLabel: "Reset filters",
        }}
        noJobs={{
          title: "No open positions right now",
          description:
            "New opportunities will be posted here. Check back soon.",
        }}
        pageSize={block.pageSize}
      />
    </div>
  );
}

export const jobListingEntries: GalleryEntry[] = [
  {
    id: "career/list/open-positions",
    frame: "full",
    render: () => <Listing jobs={many} />,
  },
  {
    id: "career/list/open-positions-empty",
    frame: "full",
    render: () => <Listing jobs={[]} />,
  },
];
