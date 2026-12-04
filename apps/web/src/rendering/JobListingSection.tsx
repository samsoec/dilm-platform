import { JobListing } from "@/components/sections/JobListing";
import { JobListingHeading } from "@/components/sections/JobListingHeading";

import { jobCards, type JobListingSiteBlock } from "./jobListing";
import type { BlockProps } from "./types";

export function JobListingSection({
  block,
  context,
}: BlockProps<JobListingSiteBlock>) {
  const { filters } = block;
  return (
    <div data-company={context.tenant} className="contents">
      <JobListing
        locale={context.locale}
        path={context.path}
        heading={<JobListingHeading heading={block.heading} />}
        jobs={jobCards(block.items ?? [], context.locale)}
        filters={{
          search: filters?.search !== false,
          department: filters?.department !== false,
          location: filters?.location !== false,
          jobType: filters?.jobType !== false,
        }}
        searchPlaceholder={block.searchPlaceholder ?? ""}
        noMatch={{
          title: block.noMatch?.title ?? "",
          description: block.noMatch?.description ?? "",
          resetLabel: block.noMatch?.resetLabel ?? "",
        }}
        noJobs={{
          title: block.noJobs?.title ?? "",
          description: block.noJobs?.description ?? "",
        }}
        pageSize={block.pageSize}
      />
    </div>
  );
}
