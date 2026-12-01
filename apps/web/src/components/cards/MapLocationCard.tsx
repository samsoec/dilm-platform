import type { Locale } from "@/tenant/locales";

import { Button } from "../Button";
import { WHOLE_PIXEL_HEIGHT } from "../classes";

import type { CardHeadingLevel } from "./CardSurface";

export function MapLocationCard({
  name,
  headingLevel = 3,
  address,
  action,
  locale,
}: {
  name: string;
  headingLevel?: CardHeadingLevel;
  address: string;
  action?: { label: string; href: string };
  locale: Locale;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex w-full flex-col items-center gap-4xlarge rounded-xxxlarge bg-surface-default p-5xlarge text-center">
        <div className="flex w-full flex-col gap-xlarge">
          <Heading className="text-heading-6 text-text-default">{name}</Heading>
          <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
            {address}
          </p>
        </div>
        {action ? (
          <Button
            kind="link"
            variant="invert"
            href={action.href}
            locale={locale}
            newTab
          >
            {action.label}
          </Button>
        ) : null}
      </div>
      <div className="flex w-full justify-center">
        {" "}
        <svg
          aria-hidden
          viewBox="0 0 28 15"
          width={28}
          height={15}
          className="block fill-current text-icon-invert"
        >
          <path d="M0 0H28L14 15Z" />
        </svg>
      </div>
    </div>
  );
}
