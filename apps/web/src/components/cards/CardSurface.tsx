import type { ReactNode } from "react";

import { WHOLE_PIXEL_HEIGHT } from "../classes";

export type CardHeadingLevel = 2 | 3 | 4;

export type CardTone = "default" | "subtle";

const TONES: Record<CardTone, string> = {
  default: "bg-surface-default",
  subtle: "bg-surface-subtle",
};

export function CardSurface({
  tone = "default",
  children,
}: {
  tone?: CardTone;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex w-full flex-col items-start gap-5xlarge rounded-xxxlarge p-4xlarge ${TONES[tone]}`}
    >
      {children}
    </div>
  );
}

export function CardText({
  overline,
  title,
  headingLevel = 3,
  children,
}: {
  overline?: string;
  title: string;
  headingLevel?: CardHeadingLevel;
  children?: ReactNode;
}) {
  const Heading = `h${headingLevel}` as const;
  const text = (
    <div className="flex w-full flex-col gap-xlarge">
      <Heading
        className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
      >
        {title}
      </Heading>
      {children ? (
        <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
          {children}
        </p>
      ) : null}
    </div>
  );
  if (!overline) return text;
  return (
    <div className="flex w-full flex-col gap-xxxlarge">
      <p
        className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
      >
        {overline}
      </p>
      {text}
    </div>
  );
}
