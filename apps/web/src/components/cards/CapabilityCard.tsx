import type { ReactNode } from "react";

import {
  CardSurface,
  CardText,
  type CardHeadingLevel,
  type CardTone,
} from "./CardSurface";

export function CapabilityCard({
  icon,
  overline,
  title,
  headingLevel,
  tone,
  children,
}: {
  icon?: ReactNode;
  overline?: string;
  title: string;
  headingLevel?: CardHeadingLevel;
  tone?: CardTone;
  children?: string | null;
}) {
  return (
    <CardSurface tone={tone}>
      {icon ? (
        <div className="flex size-[3.5rem] items-center justify-center rounded-xxxlarge bg-surface-brand-subtle text-text-brand">
          {icon}
        </div>
      ) : null}
      <CardText overline={overline} title={title} headingLevel={headingLevel}>
        {children}
      </CardText>
    </CardSurface>
  );
}
