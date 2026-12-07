import type { PageHeroBlock } from "@dilm/shared-types";
import Image from "next/image";

import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";

const ALIGN = {
  center: {
    stack: "items-center text-center",
    description: "max-w-[51.25rem]",
  },
  left: { stack: "items-start text-left", description: "max-w-[51.25rem]" },
  split: { stack: "items-start text-left", description: "max-w-[34rem]" },
} as const;

export function PageHero({
  block,
  loose = false,
}: {
  block: PageHeroBlock;
  loose?: boolean;
}) {
  const { heading, backgroundImage } = block;
  const media =
    typeof backgroundImage === "object" ? (backgroundImage as MediaDoc) : null;
  const src = media === null ? null : mediaSrc(media);
  const align = ALIGN[heading.align];
  const split = heading.align === "split";
  return (
    <section
      data-block="pageHero"
      data-section="hero"
      className={`relative isolate bg-surface-invert px-4xlarge ${loose ? "pb-7xlarge" : "pb-6xlarge"} pt-11xlarge text-text-invert layout:h-[27.25rem] layout:px-none layout:pb-none layout:pt-[11.25rem]`}
    >
      {media !== null && src !== null ? (
        <Image
          src={src}
          alt={media.alt}
          priority
          sizes="100vw"
          width={media.width ?? 1920}
          height={media.height ?? 438}
          className="absolute inset-x-none top-none -z-20 h-full w-full object-cover layout:h-[27.375rem]"
        />
      ) : null}
      <div className="absolute inset-x-none top-none -z-10 h-full bg-linear-to-b from-overlay-default/40 to-overlay-default layout:h-[27.375rem]" />
      <div
        data-reveal
        className={`mx-auto flex max-w-[75rem] flex-col gap-5xlarge ${align.stack} ${split ? "layout:flex-row layout:items-end layout:justify-between" : ""}`}
      >
        <div className={`flex w-full flex-col gap-4xlarge ${align.stack}`}>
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
            className={`w-full text-body-1 text-text-invert/70 ${WHOLE_PIXEL_HEIGHT} ${align.description}`}
          >
            {heading.description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
