import type { SiteMedia } from "@dilm/shared-types";

import { mediaSrc } from "@/images/mediaImage";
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
  file = false,
  compact = false,
  href,
  locale,
}: {
  photo: SiteMedia | null;
  title: string;
  headingLevel?: CardHeadingLevel;
  actionLabel: string;
  file?: boolean;
  compact?: boolean;
  lifted?: boolean;
  href: string;
  locale: Locale;
}) {
  const Heading = `h${headingLevel}` as const;
  const coverless = compact && (photo === null || mediaSrc(photo) === null);
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      file={file}
      className={`overflow-hidden bg-surface-brand ${compact ? "aspect-[3/4] layout:aspect-[265/353]" : "aspect-[386/560]"}`}
    >
      <CardPhoto
        photo={photo}
        fill="bg-surface-brand"
        sizes={
          compact
            ? "(min-width: 768px) 265px, 50vw"
            : "(min-width: 768px) 386px, 100vw"
        }
      />
      <div
        className={`absolute inset-[0] flex items-center bg-linear-to-t from-overlay-default to-transparent text-text-invert ${coverless ? "" : "opacity-0 lift:opacity-100"} ${compact ? "px-xlarge layout:px-4xlarge" : "px-5xlarge"}`}
      >
        <div
          className={`flex w-full flex-col ${compact ? "gap-xxxlarge" : "gap-5xlarge"}`}
        >
          <Heading
            className={`text-center ${compact ? "line-clamp-4 text-body-2-bold" : "text-heading-5"} ${WHOLE_PIXEL_HEIGHT}`}
          >
            {title}
          </Heading>
          <span
            className={`flex items-center gap-xlarge self-center rounded-xlarge text-action-1 ${compact ? "min-h-[1.625rem] justify-center text-center" : "h-[1.625rem]"}`}
          >
            {actionLabel}
            <PlaceholderIcon size={20} />
          </span>
        </div>
      </div>
    </CardLink>
  );
}
