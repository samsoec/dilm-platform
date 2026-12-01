import type { ComponentType } from "react";

import type { IconProps } from "../icons";

import { CardSurface, CardText, type CardHeadingLevel } from "./CardSurface";

export function CapabilityCard({
  icon: CardIcon,
  title,
  headingLevel,
  children,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  headingLevel?: CardHeadingLevel;
  children: string;
}) {
  return (
    <CardSurface>
      <div className="flex size-[3.5rem] items-center justify-center rounded-xxxlarge bg-surface-brand-subtle text-text-brand">
        <CardIcon size={32} />
      </div>
      <CardText title={title} headingLevel={headingLevel}>
        {children}
      </CardText>
    </CardSurface>
  );
}
