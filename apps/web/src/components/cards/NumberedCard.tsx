import { WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "../classes";

import { CardSurface, CardText, type CardHeadingLevel } from "./CardSurface";

export function NumberedCard({
  number,
  overline,
  title,
  headingLevel,
  children,
}: {
  number: number;
  overline?: string;
  title: string;
  headingLevel?: CardHeadingLevel;
  children: string;
}) {
  return (
    <CardSurface>
      <span
        className={`text-heading-3 text-text-disabled ${WHOLE_PIXEL_WIDTH}`}
      >
        {String(number).padStart(2, "0")}
      </span>
      <div className="flex w-full flex-col gap-xxxlarge">
        {overline ? (
          <p
            className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
          >
            {overline}
          </p>
        ) : null}
        <CardText title={title} headingLevel={headingLevel}>
          {children}
        </CardText>
      </div>
    </CardSurface>
  );
}
