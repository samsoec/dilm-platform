import type { PublicationHeroBlock } from "@dilm/shared-types";
import Image from "next/image";

import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

import { Button } from "../Button";
import {
  tabItemClasses,
  WHOLE_PIXEL_HEIGHT,
  WHOLE_PIXEL_WIDTH,
} from "../classes";
import { FIELD_TEXT, ONE_LINE } from "../form/Field";
import { SearchIcon } from "../icons";
import { RichHeading } from "../shell/RichHeading";

export type PublicationHeroTab = {
  label: string;
  href: string;
  active: boolean;
};

export function PublicationHero({
  block,
  tabs,
  searchAction,
  query,
}: {
  block: PublicationHeroBlock;
  tabs: PublicationHeroTab[];
  searchAction: string;
  query?: string;
}) {
  const { heading, backgroundImage } = block;
  const media =
    typeof backgroundImage === "object" ? (backgroundImage as MediaDoc) : null;
  const src = media === null ? null : mediaSrc(media);
  const placeholder = block.searchPlaceholder ?? "";
  const searchLabel = block.searchLabel ?? "";
  return (
    <section
      data-block="publicationHero"
      className="relative isolate bg-surface-invert px-4xlarge pt-11xlarge pb-7xlarge text-text-invert layout:h-[39rem] layout:px-none layout:pt-[11.25rem] layout:pb-none"
    >
      {media !== null && src !== null ? (
        <Image
          src={src}
          alt={media.alt}
          priority
          sizes="100vw"
          width={media.width ?? 1920}
          height={media.height ?? 624}
          className="absolute inset-x-none top-none -z-20 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-x-none top-none -z-10 h-full bg-linear-to-b from-overlay-default/40 to-overlay-default" />
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col items-center text-center"
      >
        <div className="flex w-full flex-col items-center gap-4xlarge">
          {heading.eyebrow ? (
            <p
              className={`w-full text-caption-1 uppercase ${WHOLE_PIXEL_HEIGHT}`}
            >
              {heading.eyebrow}
            </p>
          ) : null}
          {heading.title ? (
            <h1 className={`w-full text-heading-2 ${WHOLE_PIXEL_HEIGHT}`}>
              <RichHeading root={heading.title.root} />
            </h1>
          ) : null}
        </div>
        {heading.description ? (
          <p
            className={`mt-5xlarge w-full max-w-[51.25rem] text-body-1 text-text-invert/70 ${WHOLE_PIXEL_HEIGHT}`}
          >
            {heading.description}
          </p>
        ) : null}
        <div className="mt-6xlarge flex w-full max-w-[48.75rem] flex-col items-center gap-4xlarge layout:mt-7xlarge layout:gap-5xlarge">
          {placeholder ? (
            <form
              role="search"
              method="get"
              action={searchAction}
              className="flex w-full items-center gap-xxxlarge rounded-xlarge bg-surface-default py-xlarge pr-xlarge pl-xxxlarge text-text-default ring-[0.5px] ring-border-default inset-ring-[0.5px] inset-ring-border-default"
            >
              <input
                type="search"
                name="q"
                defaultValue={query ?? ""}
                placeholder={placeholder}
                aria-label={placeholder}
                className={`${FIELD_TEXT} ${ONE_LINE} text-ellipsis`}
              />
              <Button
                type="submit"
                iconEnd={SearchIcon}
                aria-label={searchLabel || placeholder}
                className="gap-none! layout:gap-xlarge!"
              >
                <span className="hidden layout:inline">{searchLabel}</span>
              </Button>
            </form>
          ) : null}
          {tabs.length > 0 ? (
            <nav
              aria-label={heading.eyebrow ?? placeholder}
              className="inline-flex max-w-full overflow-x-auto rounded-xxxlarge bg-surface-default p-xlarge"
            >
              <div className="flex w-max gap-xlarge">
                {tabs.map((tab) => (
                  <a
                    key={tab.href}
                    href={tab.href}
                    aria-current={tab.active ? "page" : undefined}
                    className={`${tabItemClasses(tab.active)} ${tab.active ? "" : "bg-surface-subtle layout:not-hover:bg-transparent"}`}
                  >
                    <span className={WHOLE_PIXEL_WIDTH}>{tab.label}</span>
                  </a>
                ))}
              </div>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
