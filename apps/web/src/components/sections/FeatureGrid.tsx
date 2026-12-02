import type { FeatureGridBlock } from "@dilm/shared-types";
import Image from "next/image";

import { mediaImageProps, type MediaDoc } from "@/images/mediaImage";

import { WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "../classes";
import { RichHeading } from "../shell/RichHeading";

type Item = FeatureGridBlock["items"][number];

const COLUMNS = {
  "3": "layout:grid-cols-3",
  "4": "layout:grid-cols-4",
} as const;

export function itemMarker(
  style: FeatureGridBlock["markerStyle"],
  item: Item,
  index: number,
): string {
  if (style === "number") return String(index + 1).padStart(2, "0");
  if (style === "letter") return item.marker ?? "";
  return "";
}

function Heading({ heading }: { heading: FeatureGridBlock["heading"] }) {
  const split = heading.align === "split";
  const centered = heading.align === "center";
  if (!heading.eyebrow && !heading.title && !heading.description) return null;
  return (
    <div
      data-reveal
      className={`flex flex-col gap-4xlarge ${centered ? "items-center text-center" : ""} ${split ? "layout:flex-row layout:items-end layout:justify-between" : ""}`}
    >
      <div
        className={`flex flex-col gap-xxxlarge layout:gap-4xlarge ${split ? "layout:w-[38.5rem]" : ""}`}
      >
        {heading.eyebrow ? (
          <p className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
            {heading.eyebrow}
          </p>
        ) : null}
        {heading.title ? (
          <h2
            className={`text-heading-3 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            <RichHeading root={heading.title.root} />
          </h2>
        ) : null}
      </div>
      {heading.description ? (
        <p
          className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT} ${split ? "layout:w-[35rem]" : "max-w-[51.25rem]"}`}
        >
          {heading.description}
        </p>
      ) : null}
    </div>
  );
}

function GridItem({
  item,
  marker,
  card,
}: {
  item: Item;
  marker: string;
  card: boolean;
}) {
  return (
    <li
      data-reveal
      className={`flex gap-4xlarge rounded-xxxlarge bg-surface-default p-4xlarge layout:flex-col layout:gap-5xlarge ${card ? "ring-1" : "layout:ring-1"} ring-inset ring-border-default`}
    >
      {marker ? (
        <p
          aria-hidden
          className={`shrink-0 self-start text-heading-3 text-text-disabled ${WHOLE_PIXEL_HEIGHT} ${WHOLE_PIXEL_WIDTH}`}
        >
          {marker}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-xlarge">
        {item.eyebrow ? (
          <p className={`text-caption-2 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
            {item.eyebrow}
          </p>
        ) : null}
        <h3
          className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
        >
          {item.title}
        </h3>
        {item.description ? (
          <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
            {item.description}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function FeatureGrid({ block }: { block: FeatureGridBlock }) {
  const photo =
    typeof block.bottomImage === "object" && block.bottomImage !== null
      ? mediaImageProps(block.bottomImage as MediaDoc)
      : null;
  const card = block.cardStyle === "card";
  return (
    <section
      id={block.appearance.anchorId || undefined}
      data-block="featureGrid"
      className="bg-surface-page px-4xlarge py-6xlarge layout:px-none layout:py-10xlarge"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:gap-8xlarge">
        <Heading heading={block.heading} />
        <ul
          className={`grid grid-cols-1 layout:gap-4xlarge ${card ? "gap-xxxlarge" : "gap-none"} ${COLUMNS[block.columns]}`}
        >
          {block.items.map((item, index) => (
            <GridItem
              key={item.id ?? index}
              item={item}
              marker={itemMarker(block.markerStyle, item, index)}
              card={card}
            />
          ))}
        </ul>
        {photo ? (
          <div data-reveal>
            <Image
              {...photo}
              sizes="(min-width: 80rem) 75rem, 100vw"
              className="aspect-square! w-full rounded-xxxlarge object-cover layout:aspect-[5/2]! layout:object-[50%_35.5%]"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
