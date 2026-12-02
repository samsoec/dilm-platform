import type { Job, SiteBlock } from "@dilm/shared-types";

import type { JobCardData } from "@/components/sections/jobFilter";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

export function jobCards(items: Job[], locale: Locale): JobCardData[] {
  const types: Record<string, string> = getDictionary(locale).jobs.types;
  return items.flatMap((job) =>
    job.path && job.title
      ? [
          {
            id: job.id,
            href: job.path,
            department: job.department ?? "",
            title: job.title,
            summary: job.summary ?? "",
            jobType: job.jobType ? (types[job.jobType] ?? job.jobType) : "",
            jobTypeKey: job.jobType ?? "",
            location: job.location ?? "",
          },
        ]
      : [],
  );
}

export type JobListingSiteBlock = Extract<
  SiteBlock,
  { blockType: "jobListing" }
>;
