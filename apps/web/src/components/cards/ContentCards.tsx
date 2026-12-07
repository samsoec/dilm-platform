import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";
import type { ReactNode } from "react";

import { mediaSrc } from "@/images/mediaImage";
import type { Locale } from "@/tenant/locales";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { MarkerIcon, QuoteIcon } from "../icons";

import { CardLink, CardPhoto } from "./CardLink";
import type { CardHeadingLevel } from "./CardSurface";

type LinkProps = {
  href: string;
  locale: Locale;
  lifted?: boolean;
  headingLevel?: CardHeadingLevel;
};

const CATEGORY = `text-caption-2 text-text-brand ${WHOLE_PIXEL_HEIGHT}`;
const DATE = `text-body-3 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`;
const DESCRIPTION = `text-body-2 ${WHOLE_PIXEL_HEIGHT}`;
const SUBTLE = "text-text-subtle";
const BODY_TITLE = `line-clamp-2 text-body-1-bold text-text-default lift:text-text-brand ${WHOLE_PIXEL_HEIGHT}`;
const SMALL_TITLE =
  "line-clamp-2 text-heading-6 text-text-default lift:text-text-brand";
const BORDERED =
  "outline-solid outline-1 -outline-offset-1 outline-border-default";

function Heading({
  level = 3,
  className,
  children,
  ...rest
}: {
  level?: CardHeadingLevel;
  className: string;
  children: ReactNode;
  "data-allow-clip"?: boolean;
  "data-allow-overlap"?: boolean;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={className} {...rest}>
      {children}
    </Tag>
  );
}

export function ArticleCard({
  layout,
  photo,
  category,
  title,
  headingLevel,
  description,
  date,
  lifted,
  file,
  borderless = false,
  href,
  locale,
}: LinkProps & {
  file?: boolean;
  borderless?: boolean;
  layout: "horizontal" | "vertical";
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
  date: string;
}) {
  const horizontal = layout === "horizontal";
  const zoom = horizontal ? "lift:scale-[1.098]" : "";
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      file={file}
      className={`overflow-hidden bg-surface-default ${borderless ? "" : BORDERED} ${
        horizontal ? "layout:flex layout:min-h-[14.3125rem]" : ""
      }`}
    >
      <div
        className={`relative aspect-[350/233] w-full overflow-hidden ${
          horizontal
            ? "layout:aspect-auto layout:w-[21.5rem] layout:shrink-0"
            : ""
        }`}
      >
        <CardPhoto
          photo={photo}
          fill="bg-deep-blue-500"
          zoom={zoom}
          sizes="(min-width: 1280px) 344px, 100vw"
        />
      </div>
      <div
        className={`flex flex-col gap-xxxlarge p-4xlarge ${
          horizontal ? "layout:justify-center" : ""
        }`}
      >
        <p className={CATEGORY}>{category}</p>
        <div className="flex flex-col gap-xlarge">
          <Heading level={headingLevel} data-allow-clip className={BODY_TITLE}>
            {title}
          </Heading>
          <p
            data-allow-clip
            data-allow-overlap
            className={`line-clamp-2 ${DESCRIPTION} ${SUBTLE}`}
          >
            {description}
          </p>
        </div>
        <p className={DATE}>{date}</p>
      </div>
    </CardLink>
  );
}

export function FeaturedArticleCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  date,
  lifted,
  href,
  locale,
}: LinkProps & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
  date: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className={`overflow-hidden bg-surface-default ${BORDERED}`}
    >
      <div className="relative aspect-[350/233] w-full overflow-hidden layout:aspect-[760/507]">
        <CardPhoto
          photo={photo}
          fill="bg-deep-blue-500"
          zoom="lift:scale-[1.098]"
          sizes="(min-width: 1280px) 760px, 100vw"
        />
      </div>
      <div className="flex flex-col gap-xlarge p-4xlarge layout:mt-[2rem] layout:gap-[1.5rem] layout:px-[1.5rem] layout:pt-none layout:pb-[1.5rem]">
        <div className="flex flex-col gap-xxxlarge layout:gap-[1.25rem]">
          <div className="flex items-center justify-between gap-xxxlarge">
            <p className={`${CATEGORY} layout:text-caption-1`}>{category}</p>
            <p className={`${DATE} hidden layout:block`}>{date}</p>
          </div>
          <Heading
            level={headingLevel}
            data-allow-clip
            data-allow-overlap
            className={`line-clamp-2 text-body-1-bold text-text-default layout:text-heading-4 lift:text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
          >
            {title}
          </Heading>
        </div>
        <p
          data-allow-clip
          data-allow-overlap
          className={`line-clamp-2 ${DESCRIPTION} ${SUBTLE}`}
        >
          {description}
        </p>
        <p className={`${DATE} mt-[0.5rem] layout:hidden`}>{date}</p>
      </div>
    </CardLink>
  );
}

export function NewsSummaryCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  date,
  lifted,
  href,
  locale,
}: LinkProps & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
  date: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="overflow-hidden bg-surface-default pb-4xlarge"
    >
      <div className="relative aspect-[320/213] w-full overflow-hidden bg-text-brand">
        <CardPhoto
          photo={photo}
          fill="bg-text-brand"
          zoom="lift:scale-x-120 lift:scale-y-[1.1925]"
          sizes="(min-width: 1280px) 320px, 100vw"
        />
      </div>
      <div className="mt-4xlarge flex flex-col gap-xxxlarge px-4xlarge">
        <p className={CATEGORY}>{category}</p>
        <div className="flex flex-col gap-[7px]">
          <Heading level={headingLevel} className={BODY_TITLE}>
            {title}
          </Heading>
          <p className={`line-clamp-2 text-body-2 ${SUBTLE}`}>{description}</p>
        </div>
        <p className={DATE}>{date}</p>
      </div>
    </CardLink>
  );
}

export function CertificationCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  lifted,
  href,
  locale,
}: LinkProps & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="overflow-hidden bg-surface-default"
    >
      <div className="relative aspect-[320/212] w-full overflow-hidden">
        <CardPhoto
          photo={photo}
          fill="bg-deep-blue-500"
          sizes="(min-width: 1280px) 320px, 100vw"
        />
      </div>
      <div className="flex flex-col gap-xxxlarge p-4xlarge">
        <p className={CATEGORY}>{category}</p>
        <div className="flex flex-col gap-xlarge">
          <Heading level={headingLevel} className={SMALL_TITLE}>
            {title}
          </Heading>
          <p className={`line-clamp-3 ${DESCRIPTION} ${SUBTLE}`}>
            {description}
          </p>
        </div>
      </div>
    </CardLink>
  );
}

export function CertificationSlideCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  href,
  locale,
}: Omit<LinkProps, "lifted"> & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
}) {
  const src = photo === null ? null : mediaSrc(photo);
  return (
    <CardLink
      href={href}
      locale={locale}
      className="flex aspect-square flex-col items-center gap-5xlarge overflow-hidden bg-surface-default px-4xlarge pt-8xlarge text-center"
    >
      <div className="relative size-[17.5rem] shrink-0">
        {photo !== null && src !== null ? (
          <Image
            src={src}
            alt={photo.alt}
            fill
            sizes="280px"
            className="object-contain"
          />
        ) : null}
      </div>
      <p className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
        {category}
      </p>
      <div className="flex flex-col gap-xlarge">
        <Heading
          level={headingLevel}
          className="line-clamp-2 text-heading-6 text-text-default"
        >
          {title}
        </Heading>
        <p className={`line-clamp-2 ${DESCRIPTION} ${SUBTLE}`}>{description}</p>
      </div>
    </CardLink>
  );
}

export function CertificationSummaryCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  href,
  locale,
}: Omit<LinkProps, "lifted"> & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
}) {
  const src = photo === null ? null : mediaSrc(photo);
  return (
    <CardLink
      href={href}
      locale={locale}
      className="overflow-hidden bg-surface-default"
    >
      <div className="flex aspect-[320/212] w-full items-center justify-center bg-surface-default">
        <div className="relative size-[10rem]">
          {photo !== null && src !== null ? (
            <Image
              src={src}
              alt={photo.alt}
              fill
              sizes="160px"
              className="object-contain"
            />
          ) : null}
        </div>
      </div>
      <div className="flex flex-col gap-xxxlarge p-4xlarge">
        <p className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
          {category}
        </p>
        <div className="flex flex-col gap-xlarge">
          <Heading
            level={headingLevel}
            className="line-clamp-2 text-heading-6 text-text-default"
          >
            {title}
          </Heading>
          <p className={`line-clamp-3 ${DESCRIPTION} ${SUBTLE}`}>
            {description}
          </p>
        </div>
      </div>
    </CardLink>
  );
}

export function AwardCard({
  layout,
  photo,
  category,
  title,
  headingLevel,
  description,
  date,
  lifted,
  href,
  locale,
}: LinkProps & {
  layout: "horizontal" | "vertical";
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
  date: string;
}) {
  const horizontal = layout === "horizontal";
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className={`overflow-hidden bg-surface-default ${
        horizontal ? "layout:flex" : ""
      }`}
    >
      <div
        className={`relative aspect-[350/248] w-full overflow-hidden bg-surface-default ${
          horizontal ? "layout:aspect-auto layout:w-1/2 layout:shrink-0" : ""
        }`}
      >
        <CardPhoto
          photo={photo}
          fill="bg-[#d9d9d9]"
          still
          sizes="(min-width: 1280px) 350px, 100vw"
        />
      </div>
      <div
        className={`flex flex-col gap-xxxlarge p-4xlarge ${
          horizontal ? "layout:flex-1 layout:justify-between" : ""
        }`}
      >
        <div className="flex flex-col gap-xxxlarge">
          <p className={CATEGORY}>{category}</p>
          <div className="flex flex-col gap-xlarge">
            <Heading level={headingLevel} className={BODY_TITLE}>
              {title}
            </Heading>
            <p className={`line-clamp-3 ${DESCRIPTION} ${SUBTLE}`}>
              {description}
            </p>
          </div>
        </div>
        <p className={`text-body-3 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
          {date}
        </p>
      </div>
    </CardLink>
  );
}

export function CareerOpeningCard({
  category,
  title,
  headingLevel,
  description,
  employment,
  location,
  href,
  locale,
  bordered = false,
}: Omit<LinkProps, "lifted"> & {
  category: string;
  title: string;
  description: string;
  employment: string;
  location: string;
  bordered?: boolean;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      className={`bg-surface-default p-4xlarge ${bordered ? BORDERED : ""}`}
    >
      <div className="flex flex-col gap-xxxlarge">
        <p className={CATEGORY}>{category}</p>
        <div className="flex flex-col gap-xlarge">
          <Heading
            level={headingLevel}
            className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {title}
          </Heading>
          <p className={`line-clamp-3 ${DESCRIPTION} ${SUBTLE}`}>
            {description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-xxxlarge text-body-2 text-text-brand">
          <span className={WHOLE_PIXEL_HEIGHT}>{employment}</span>
          <span className="flex items-center gap-xlarge">
            <MarkerIcon size={20} />
            <span className={WHOLE_PIXEL_HEIGHT}>{location}</span>
          </span>
        </div>
      </div>
    </CardLink>
  );
}

export function ImpactStoryCard({
  photo,
  category,
  title,
  headingLevel,
  description,
  href,
  locale,
}: Omit<LinkProps, "lifted"> & {
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      className="aspect-[590/480] overflow-hidden"
    >
      <CardPhoto
        photo={photo}
        still
        fill="bg-dark-indigo-500"
        sizes="(min-width: 1280px) 590px, 100vw"
      />
      <div
        aria-hidden
        className="absolute inset-[0] bg-linear-to-t from-overlay-default to-transparent"
      />
      <div className="absolute inset-x-4xlarge bottom-4xlarge flex flex-col gap-xxlarge text-text-invert">
        <div className="flex flex-col gap-xlarge">
          <p className={`text-caption-2 ${WHOLE_PIXEL_HEIGHT}`}>{category}</p>
          <Heading level={headingLevel} className="line-clamp-2 text-heading-6">
            {title}
          </Heading>
        </div>
        <p
          className={`line-clamp-2 ${DESCRIPTION} text-text-invert opacity-70`}
        >
          {description}
        </p>
      </div>
    </CardLink>
  );
}

export function RelatedArticleItem({
  index,
  category,
  title,
  headingLevel,
  date,
  lifted,
  hugging = false,
  href,
  locale,
}: LinkProps & {
  index: number;
  hugging?: boolean;
  category: string;
  title: string;
  date: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="flex gap-xxxlarge"
    >
      <span
        aria-hidden
        data-slot="highlight-ordinal"
        className={`${hugging ? "layout:w-8xlarge" : "w-8xlarge"} shrink-0 self-start text-heading-4 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
      >
        {String(index).padStart(2, "0")}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-xxlarge">
        <p className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
          {category}
        </p>
        <Heading
          level={headingLevel}
          data-allow-clip
          data-allow-overlap
          className={`${hugging ? "layout:line-clamp-2" : "line-clamp-2"} text-body-1-bold text-text-default lift:text-text-action ${WHOLE_PIXEL_HEIGHT}`}
        >
          {title}
        </Heading>
        <p className={DATE}>{date}</p>
      </div>
    </CardLink>
  );
}

export function CertificatePreviewCard({
  photo,
  actionLabel,
  lifted,
  href,
  locale,
}: Omit<LinkProps, "headingLevel"> & {
  photo: SiteMedia | null;
  actionLabel: string;
}) {
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className={`aspect-[285/402] overflow-hidden bg-surface-default ${BORDERED}`}
    >
      <CardPhoto
        photo={photo}
        still
        fill="bg-surface-subtle"
        sizes="(min-width: 1280px) 285px, 100vw"
      />
      <div
        aria-hidden
        className="absolute inset-[0] bg-icon-default opacity-0 transition-interactive lift:opacity-70"
      />
      <span className="absolute inset-[0] flex items-center justify-center opacity-0 transition-interactive lift:opacity-100">
        <span className="inline-flex min-h-8xlarge items-center justify-center rounded-xlarge px-xxxlarge py-xlarge text-action-1 text-text-invert">
          {actionLabel}
        </span>
      </span>
    </CardLink>
  );
}

export function TestimonialCard({
  quote,
  name,
  position,
  initials,
}: {
  quote: string;
  name: string;
  position: string;
  initials: string;
}) {
  return (
    <figure className="flex w-full flex-col gap-5xlarge rounded-xxxlarge bg-surface-default p-4xlarge">
      <div className="flex flex-col gap-xxxlarge">
        <QuoteIcon size={32} className="text-text-brand" />
        <blockquote
          className={`text-body-1 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
        >
          {quote}
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-xxxlarge">
        <span
          aria-hidden
          className="flex size-[3.5rem] shrink-0 items-center justify-center rounded-xxxlarge bg-surface-brand-subtle text-heading-6 text-text-brand"
        >
          <span>{initials}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-small">
          <span className="text-body-1-bold text-text-default">{name}</span>
          <span
            className={`text-body-3 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            {position}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
