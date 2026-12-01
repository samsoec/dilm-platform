import type { SiteMedia } from "@dilm/shared-types";

import type { Locale } from "@/tenant/locales";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { PlaceholderIcon } from "../icons";

import { CardLink, CardPhoto } from "./CardLink";
import type { CardHeadingLevel } from "./CardSurface";

export function IndustrySectorCard({
  photo,
  title,
  headingLevel = 3,
  href,
  locale,
}: {
  photo: SiteMedia | null;
  title: string;
  headingLevel?: CardHeadingLevel;
  href: string;
  locale: Locale;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <CardLink href={href} locale={locale} className="">
      <div className="relative aspect-square w-full overflow-hidden rounded-xxxlarge bg-deep-blue-500">
        <CardPhoto
          photo={photo}
          fill="bg-deep-blue-500"
          sizes="(min-width: 768px) 386px, 100vw"
        />
      </div>
      <div className="mt-xlarge px-4xlarge">
        <Heading className="text-center text-body-2-bold text-text-default">
          {title}
        </Heading>
      </div>
    </CardLink>
  );
}

export function ReportDownloadCard({
  photo,
  title,
  headingLevel = 3,
  actionLabel,
  lifted,
  href,
  locale,
}: {
  photo: SiteMedia | null;
  title: string;
  headingLevel?: CardHeadingLevel;
  actionLabel: string;
  lifted?: boolean;
  href: string;
  locale: Locale;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="aspect-[386/560] overflow-hidden bg-surface-brand"
    >
      <CardPhoto
        photo={photo}
        fill="bg-surface-brand"
        sizes="(min-width: 768px) 386px, 100vw"
      />
      <div className="absolute inset-[0] flex items-center bg-linear-to-t from-overlay-default to-transparent px-5xlarge text-text-invert opacity-0 lift:opacity-100">
        <div className="flex w-full flex-col gap-5xlarge">
          <Heading
            className={`text-center text-heading-5 ${WHOLE_PIXEL_HEIGHT}`}
          >
            {title}
          </Heading>
          <span className="flex h-[1.625rem] items-center gap-xlarge self-center rounded-xlarge text-action-1">
            {actionLabel}
            <PlaceholderIcon size={20} />
          </span>
        </div>
      </div>
    </CardLink>
  );
}
