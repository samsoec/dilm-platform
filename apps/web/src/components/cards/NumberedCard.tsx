import { WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "../classes";

import {
  CardSurface,
  CardText,
  type CardHeadingLevel,
  type CardTone,
} from "./CardSurface";

export function NumberedCard({
  number,
  overline,
  title,
  headingLevel,
  tone,
  children,
}: {
  number?: number;
  overline?: string;
  title: string;
  headingLevel?: CardHeadingLevel;
  tone?: CardTone;
  children?: string | null;
}) {
  return (
    <CardSurface tone={tone}>
      {number === undefined ? null : (
        <span
          className={`text-heading-3 text-text-disabled ${WHOLE_PIXEL_WIDTH} ${WHOLE_PIXEL_HEIGHT}`}
        >
          {String(number).padStart(2, "0")}
        </span>
      )}
      <CardText overline={overline} title={title} headingLevel={headingLevel}>
        {children}
      </CardText>
    </CardSurface>
  );
}
