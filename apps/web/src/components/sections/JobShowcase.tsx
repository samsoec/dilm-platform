import type { JobShowcaseBlock } from "@dilm/shared-types";
import Image from "next/image";
import type { ReactNode } from "react";

import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";

export function JobShowcase({
  heading,
  backgroundImage,
  cards,
  action,
}: {
  heading: JobShowcaseBlock["heading"];
  backgroundImage: MediaDoc | null;
  cards: ReactNode[];
  action: ReactNode;
}) {
  const src = backgroundImage === null ? null : mediaSrc(backgroundImage);
  return (
    <section
      data-block="jobShowcase"
      className="relative isolate overflow-hidden bg-deep-blue-500 px-4xlarge py-7xlarge text-text-invert layout:px-none layout:py-10xlarge"
    >
      {backgroundImage !== null && src !== null ? (
        <Image
          src={src}
          alt={backgroundImage.alt}
          sizes="100vw"
          width={backgroundImage.width ?? 1920}
          height={backgroundImage.height ?? 665}
          className="absolute inset-x-none top-none -z-20 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-x-none top-none -z-10 h-full bg-linear-to-b from-overlay-default/75 to-overlay-default/58" />
      <div
        data-allow-clip
        className="mx-auto flex max-w-[75rem] flex-col gap-4xlarge layout:gap-8xlarge"
      >
        <div
          data-reveal
          className="flex flex-col w-full items-center gap-4xlarge text-center layout:gap-5xlarge"
        >
          <div className="flex w-full flex-col gap-xxxlarge layout:gap-4xlarge">
            {heading.eyebrow ? (
              <p className={`text-caption-1 uppercase ${WHOLE_PIXEL_HEIGHT}`}>
                {heading.eyebrow}
              </p>
            ) : null}
            {heading.title ? (
              <h2 className={`text-heading-3 ${WHOLE_PIXEL_HEIGHT}`}>
                <RichHeading root={heading.title.root} />
              </h2>
            ) : null}
          </div>
          {heading.description ? (
            <p
              className={`w-full max-w-[51.25rem] text-body-2 text-text-invert/70 ${WHOLE_PIXEL_HEIGHT}`}
            >
              {heading.description}
            </p>
          ) : null}
        </div>
        {cards.length > 0 ? (
          <div
            data-reveal
            className="-mr-4xlarge overflow-x-auto overscroll-x-contain [scrollbar-width:none] layout:mr-none layout:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            <ul className="mr-4xlarge flex snap-x snap-proximity gap-xxxlarge layout:mr-none layout:grid layout:grid-cols-3 layout:gap-4xlarge">
              {cards.map((card, index) => (
                <li
                  key={index}
                  className="flex w-[20rem] shrink-0 snap-start last:mr-4xlarge layout:w-auto layout:last:mr-none"
                >
                  {card}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {action ? (
          <div data-reveal className="flex justify-center">
            {action}
          </div>
        ) : null}
      </div>
    </section>
  );
}
