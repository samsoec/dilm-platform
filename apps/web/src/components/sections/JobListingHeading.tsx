import type { JobListingBlock } from "@dilm/shared-types";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";

export function JobListingHeading({
  heading,
  balanced = false,
  fullWidth = false,
}: {
  heading: JobListingBlock["heading"];
  balanced?: boolean;
  fullWidth?: boolean;
}) {
  if (!heading.eyebrow && !heading.title && !heading.description) return null;
  const centered = heading.align === "center";
  const measure = fullWidth ? "" : "max-w-[51.25rem]";
  return (
    <div
      className={`flex flex-col gap-4xlarge layout:gap-[1.5rem] ${centered ? "items-center text-center" : "max-layout:text-center"}`}
    >
      <div className="flex flex-col gap-xxxlarge layout:gap-4xlarge">
        {heading.eyebrow ? (
          <p className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
            {heading.eyebrow}
          </p>
        ) : null}
        {heading.title ? (
          <h2
            className={`text-heading-3 text-text-default ${balanced ? "text-balance layout:pr-[12rem]" : ""} ${WHOLE_PIXEL_HEIGHT}`}
          >
            <RichHeading root={heading.title.root} />
          </h2>
        ) : null}
      </div>
      {heading.description ? (
        <p
          className={`text-body-2 text-text-subtle ${balanced ? "layout:text-balance" : measure} ${WHOLE_PIXEL_HEIGHT}`}
        >
          {heading.description}
        </p>
      ) : null}
    </div>
  );
}
