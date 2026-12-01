import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";

import { mediaSrc } from "@/images/mediaImage";
import type { Locale } from "@/tenant/locales";

import { Button } from "../Button";
import { Chip } from "../Chip";
import { WHOLE_PIXEL_HEIGHT } from "../classes";

import type { CardHeadingLevel } from "./CardSurface";

export function CompanyProfileCard({
  logo,
  name,
  headingLevel = 3,
  areas = [],
  action,
  locale,
  children,
}: {
  logo: SiteMedia | null;
  name: string;
  headingLevel?: CardHeadingLevel;
  areas?: string[];
  action?: { label: string; href: string; newTab?: boolean };
  locale: Locale;
  children: string;
}) {
  const Heading = `h${headingLevel}` as const;
  const logoSrc = logo === null ? null : mediaSrc(logo);
  return (
    <div className="flex w-full flex-col gap-5xlarge rounded-xxxlarge bg-surface-default p-4xlarge">
      <div className="h-10xlarge overflow-hidden">
        {logo !== null && logoSrc !== null ? (
          <div className="-ml-[1.125rem] flex h-full w-[8.375rem] items-center justify-center">
            <Image
              src={logoSrc}
              alt={logo.alt}
              width={102}
              height={68}
              className="h-[4.25rem] w-[6.375rem] object-contain"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-xxxlarge">
        <div className="flex flex-col gap-xlarge">
          <Heading className="text-heading-6 text-text-default">{name}</Heading>
          <p
            data-allow-clip
            data-allow-overlap
            className={`line-clamp-3 text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            {children}
          </p>
        </div>
        {areas.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-xlarge">
            {areas.map((area) => (
              <li key={area} className="flex">
                <Chip>{area}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {action ? (
        <Button
          kind="tertiary"
          variant="invert"
          href={action.href}
          newTab={action.newTab}
          locale={locale}
          className="w-full text-center"
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
