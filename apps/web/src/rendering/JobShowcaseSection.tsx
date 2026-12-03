import type { Job } from "@dilm/shared-types";

import { Button, CMS_BUTTON_APPEARANCE } from "@/components/Button";
import { CareerOpeningCard } from "@/components/cards/ContentCards";
import { JobShowcase } from "@/components/sections/JobShowcase";
import type { MediaDoc } from "@/images/mediaImage";

import { jobCards } from "./jobListing";
import { buttonHref } from "./listingCards";
import type { Block, BlockProps } from "./types";

export function JobShowcaseSection({
  block,
  context,
}: BlockProps<Extract<Block, { blockType: "jobShowcase" }>>) {
  const currentId =
    context.recordType === "job"
      ? (context.record as { id?: number } | undefined)?.id
      : undefined;
  const jobs = (block.items ?? []).filter(
    (item): item is Job =>
      typeof item === "object" && item !== null && item.id !== currentId,
  );
  const cards = jobCards(jobs, context.locale).map((job) => (
    <CareerOpeningCard
      bordered
      key={job.id}
      locale={context.locale}
      href={job.href}
      headingLevel={3}
      category={job.department}
      title={job.title}
      description={job.summary}
      employment={job.jobType}
      location={job.location}
    />
  ));
  const button = block.buttons?.[0];
  const href = button ? buttonHref(button.link, context.links) : null;
  const background = block.appearance.backgroundImage;
  return (
    <div data-company={context.tenant} className="contents">
      <JobShowcase
        heading={block.heading}
        backgroundImage={
          block.appearance.background === "image" &&
          typeof background === "object" &&
          background !== null
            ? (background as MediaDoc)
            : null
        }
        cards={cards}
        action={
          button && href ? (
            <Button
              {...CMS_BUTTON_APPEARANCE[button.style]}
              locale={context.locale}
              href={href}
              newTab={button.link.newTab ?? false}
            >
              {button.link.label}
            </Button>
          ) : null
        }
      />
    </div>
  );
}
