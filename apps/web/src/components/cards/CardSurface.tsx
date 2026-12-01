import type { ReactNode } from "react";

import { WHOLE_PIXEL_HEIGHT } from "../classes";

export type CardHeadingLevel = 2 | 3 | 4;

export function CardSurface({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-5xlarge rounded-xxxlarge bg-surface-default p-4xlarge">
      {children}
    </div>
  );
}

export function CardText({
  title,
  headingLevel = 3,
  children,
}: {
  title: string;
  headingLevel?: CardHeadingLevel;
  children: ReactNode;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className="flex w-full flex-col gap-xlarge">
      <Heading className="text-heading-6 text-text-default">{title}</Heading>
      <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
        {children}
      </p>
    </div>
  );
}
