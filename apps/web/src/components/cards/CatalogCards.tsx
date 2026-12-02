import type { SiteMedia } from "@dilm/shared-types";

import type { Locale } from "@/tenant/locales";

import { Chip } from "../Chip";
import { WHOLE_PIXEL_HEIGHT } from "../classes";

import { CardLink, CardPhoto, Reveal } from "./CardLink";
import type { CardHeadingLevel } from "./CardSurface";
import { Formula } from "./Formula";

type CatalogCardProps = {
  photo: SiteMedia | null;
  overline: string;
  title: string;
  headingLevel?: CardHeadingLevel;
  href: string;
  locale: Locale;
};

const OVERLINE = `text-caption-2 text-text-brand ${WHOLE_PIXEL_HEIGHT}`;

function Chips({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-xlarge">
      {items.map((item) => (
        <li key={item}>
          <Chip>
            <Formula>{item}</Formula>
          </Chip>
        </li>
      ))}
    </ul>
  );
}

export function ProductListingCard({
  photo,
  overline,
  title,
  headingLevel = 3,
  description,
  formula,
  variants,
  textOnly = false,
  wide = false,
  lifted,
  href,
  locale,
}: CatalogCardProps & {
  description: string;
  formula: string;
  variants: string;
  textOnly?: boolean;
  wide?: boolean;
  lifted?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="overflow-hidden bg-surface-default"
    >
      {textOnly ? null : (
        <div
          className={`relative w-full overflow-hidden ${wide ? "aspect-[386/256]" : "aspect-[320/212]"}`}
        >
          <CardPhoto
            photo={photo}
            fill="bg-deep-blue-500"
            sizes="(min-width: 768px) 320px, 100vw"
          />
        </div>
      )}
      <div
        className={`flex flex-col ${textOnly ? "gap-xlarge" : "gap-xxxlarge"} rounded-xxxlarge bg-surface-default p-4xlarge`}
      >
        <p className={OVERLINE}>{overline}</p>
        <div className="flex flex-col gap-xlarge">
          <Heading className="text-heading-6 text-text-default lift:text-text-action">
            {title}
          </Heading>
          <p
            className={`line-clamp-2 text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            {description}
          </p>
        </div>
        <div className="flex h-[1.625rem] items-center justify-between gap-xxxlarge text-body-2 text-text-brand">
          <span className={WHOLE_PIXEL_HEIGHT}>
            <Formula>{formula}</Formula>
          </span>
          <span className={WHOLE_PIXEL_HEIGHT}>{variants}</span>
        </div>
      </div>
    </CardLink>
  );
}

export function IndustryApplicationCard({
  photo,
  overline,
  title,
  headingLevel = 3,
  description,
  chips,
  lifted,
  href,
  locale,
}: CatalogCardProps & {
  description: string;
  chips: readonly string[];
  lifted?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="overflow-hidden bg-surface-default"
    >
      <div className="relative aspect-[386/256] w-full overflow-hidden">
        <CardPhoto
          photo={photo}
          fill="bg-deep-blue-500"
          sizes="(min-width: 768px) 386px, 100vw"
        />
      </div>
      <div className="flex flex-col gap-xxxlarge rounded-xxxlarge bg-surface-default p-4xlarge">
        <p className={OVERLINE}>{overline}</p>
        <div className="flex flex-col gap-xlarge">
          <Heading className="text-heading-6 text-text-default lift:text-text-action">
            {title}
          </Heading>
          <p
            className={`line-clamp-2 text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            {description}
          </p>
        </div>
        <Chips items={chips} />
      </div>
    </CardLink>
  );
}

export function SolutionIndustryCard({
  photo,
  overline,
  title,
  headingLevel = 3,
  description,
  chips,
  lifted,
  href,
  locale,
}: CatalogCardProps & {
  description: string;
  chips: readonly string[];
  lifted?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="aspect-[386/472] overflow-hidden bg-deep-blue-500"
    >
      <CardPhoto
        photo={photo}
        fill="bg-deep-blue-500"
        sizes="(min-width: 768px) 386px, 100vw"
      />
      <div className="absolute inset-x-[0] bottom-[0] bg-surface-default p-4xlarge">
        <Reveal>
          <div className="pb-xxxlarge">
            <p className={OVERLINE}>{overline}</p>
          </div>
        </Reveal>
        <Heading className="text-heading-6 text-text-default lift:text-text-brand">
          {title}
        </Heading>
        <Reveal>
          <div className="flex flex-col gap-xxxlarge pt-xlarge">
            <p
              className={`line-clamp-2 text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
            >
              {description}
            </p>
            <Chips items={chips} />
          </div>
        </Reveal>
      </div>
    </CardLink>
  );
}
