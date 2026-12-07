import type { FeatureGridBlock } from "@dilm/shared-types";
import Image from "next/image";
import type { ReactNode } from "react";

import { mediaImageProps, mediaSrc, type MediaDoc } from "@/images/mediaImage";

import { CapabilityCard } from "../cards/CapabilityCard";
import type { CardTone } from "../cards/CardSurface";
import { NumberedCard } from "../cards/NumberedCard";
import {
  BORDER_FAINT,
  WHOLE_PIXEL_HEIGHT,
  WHOLE_PIXEL_WIDTH,
} from "../classes";
import { QuoteIcon } from "../icons";
import { RichHeading } from "../shell/RichHeading";

type Item = FeatureGridBlock["items"][number];

type Layout = "cards" | "letters" | "list";

const WHOLE_LINES_HEIGHT = "h-[calc-size(auto,round(up,size_-_0.1px,1px))]";

const COLUMNS = {
  "3": "layout:grid-cols-3",
  "4": "layout:grid-cols-4",
} as const;

const INK = {
  light: {
    accent: "text-text-brand",
    strong: "text-text-default",
    soft: "text-text-subtle",
  },
  dark: {
    accent: "text-text-invert",
    strong: "text-text-invert",
    soft: "text-text-invert/70",
  },
} as const;

type Ink = (typeof INK)[keyof typeof INK];

export function itemMarker(
  style: FeatureGridBlock["markerStyle"],
  item: Item,
  index: number,
): string {
  if (style === "number") return String(index + 1).padStart(2, "0");
  if (style === "letter") return item.marker ?? "";
  return "";
}

function layoutOf(block: FeatureGridBlock): Layout {
  if (block.markerStyle === "letter") return "letters";
  return block.cardStyle === "card" ? "cards" : "list";
}

function media(value: unknown): MediaDoc | null {
  return typeof value === "object" && value !== null
    ? (value as MediaDoc)
    : null;
}

function hasText(node: unknown): boolean {
  const { text, children } = (node ?? {}) as {
    text?: string;
    children?: unknown[];
  };
  return Boolean(text?.trim()) || (children?.some(hasText) ?? false);
}

function Heading({
  heading,
  layout,
  centerOnMobile,
  ink,
}: {
  heading: FeatureGridBlock["heading"];
  layout: Layout;
  centerOnMobile: boolean;
  ink: Ink;
}) {
  const split = heading.align === "split";
  const centered = heading.align === "center";
  if (!heading.eyebrow && !heading.title && !heading.description) return null;
  const align = centered
    ? "items-center text-center"
    : centerOnMobile
      ? "items-center text-center layout:text-left"
      : "";
  const outerGap = layout === "letters" ? "gap-5xlarge" : "gap-4xlarge";
  const innerGap =
    layout === "letters" ? "gap-4xlarge" : "gap-xxxlarge layout:gap-4xlarge";
  const titleWidth = layout === "list" ? "38.5rem" : "35rem";
  return (
    <div
      data-reveal
      className={`flex flex-col ${outerGap} ${centered && layout !== "list" ? "layout:gap-5xlarge" : ""} ${align} ${split ? "layout:flex-row layout:items-end layout:justify-between" : ""}`}
    >
      <div
        style={{ "--title-width": titleWidth } as React.CSSProperties}
        className={`flex w-full flex-col ${innerGap} ${split ? "layout:w-(--title-width)" : ""}`}
      >
        {heading.eyebrow ? (
          <p className={`text-caption-1 ${ink.accent} ${WHOLE_PIXEL_HEIGHT}`}>
            {heading.eyebrow}
          </p>
        ) : null}
        {heading.title ? (
          <h2
            data-allow-overlap
            className={`text-heading-3 ${ink.strong} ${WHOLE_PIXEL_HEIGHT}`}
          >
            <RichHeading root={heading.title.root} />
          </h2>
        ) : null}
      </div>
      {heading.description ? (
        <p
          className={`text-body-2 ${ink.soft} ${layout === "list" ? WHOLE_PIXEL_HEIGHT : WHOLE_LINES_HEIGHT} ${split ? "layout:w-[35rem]" : layout === "list" ? "max-w-[51.25rem]" : "w-full"}`}
        >
          {heading.description}
        </p>
      ) : null}
    </div>
  );
}

function ItemCard({
  item,
  index,
  style,
  tone,
}: {
  item: Item;
  index: number;
  style: FeatureGridBlock["markerStyle"];
  tone: CardTone;
}) {
  const shared = {
    tone,
    title: item.title,
    overline: item.eyebrow ?? undefined,
  };
  if (style !== "icon") {
    return (
      <NumberedCard
        {...shared}
        number={style === "number" ? index + 1 : undefined}
      >
        {item.description}
      </NumberedCard>
    );
  }
  const icon = media(item.icon);
  const src = icon ? mediaSrc(icon) : null;
  return (
    <CapabilityCard
      {...shared}
      icon={
        src ? (
          <Image
            src={src}
            alt=""
            width={32}
            height={32}
            className="size-[2rem] object-contain"
          />
        ) : null
      }
    >
      {item.description}
    </CapabilityCard>
  );
}

function Cards({ block, tone }: { block: FeatureGridBlock; tone: CardTone }) {
  const icons = block.markerStyle === "icon";
  const size = icons
    ? "w-[15.25rem]"
    : block.columns === "4"
      ? "min-h-[15rem] w-[15rem]"
      : "w-[13.5625rem]";
  return (
    <div
      data-reveal
      role="group"
      aria-label={block.heading.eyebrow || undefined}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="-mr-4xlarge overflow-x-auto overscroll-x-contain [scrollbar-width:none] layout:mr-none layout:overflow-visible [&::-webkit-scrollbar]:hidden"
    >
      <ul
        className={`mr-4xlarge flex snap-x snap-proximity layout:mr-none layout:grid layout:auto-rows-fr layout:gap-4xlarge ${icons ? "gap-xxlarge" : "gap-xxxlarge"} ${COLUMNS[block.columns]}`}
      >
        {block.items.map((item, index) => (
          <li
            key={item.id ?? index}
            className={`flex shrink-0 snap-start last:mr-4xlarge layout:min-h-0 layout:w-auto layout:last:mr-none ${size}`}
          >
            <ItemCard
              item={item}
              index={index}
              style={block.markerStyle}
              tone={tone}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ItemText({ item, ink }: { item: Item; ink: Ink }) {
  return (
    <>
      {item.eyebrow ? (
        <p className={`text-caption-2 ${ink.accent} ${WHOLE_PIXEL_HEIGHT}`}>
          {item.eyebrow}
        </p>
      ) : null}
      <h3 className={`text-heading-6 ${ink.strong} ${WHOLE_PIXEL_HEIGHT}`}>
        {item.title}
      </h3>
      {item.description ? (
        <p className={`text-body-2 ${ink.soft} ${WHOLE_PIXEL_HEIGHT}`}>
          {item.description}
        </p>
      ) : null}
    </>
  );
}

function LetterItem({ item, ink }: { item: Item; ink: Ink }) {
  return (
    <li
      data-reveal
      className="flex gap-5xlarge rounded-xxxlarge px-4xlarge py-xxxlarge layout:flex-col layout:items-center layout:py-4xlarge layout:text-center"
    >
      {item.marker ? (
        <p
          aria-hidden
          className={`shrink-0 self-start text-heading-1 layout:self-center ${ink.accent} ${WHOLE_PIXEL_HEIGHT} ${WHOLE_PIXEL_WIDTH}`}
        >
          {item.marker}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-xlarge pt-xlarge layout:w-full layout:flex-none layout:pt-none">
        <ItemText item={item} ink={ink} />
      </div>
    </li>
  );
}

function ListItem({ item, marker }: { item: Item; marker: string }) {
  return (
    <li
      data-reveal
      className="flex gap-4xlarge rounded-xxxlarge bg-surface-default p-4xlarge ring-inset ring-border-default layout:flex-col layout:gap-5xlarge layout:ring-1"
    >
      {marker ? (
        <p
          aria-hidden
          className={`shrink-0 self-start text-heading-3 text-text-subtle ${WHOLE_PIXEL_HEIGHT} ${WHOLE_PIXEL_WIDTH}`}
        >
          {marker}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-xlarge">
        <ItemText item={item} ink={INK.light} />
      </div>
    </li>
  );
}

function Quote({ root, ink }: { root: unknown; ink: Ink }) {
  return (
    <blockquote
      className={`flex flex-col gap-xlarge layout:flex-row layout:gap-xxxlarge ${ink.strong}`}
    >
      <QuoteIcon size={32} />
      <p
        className={`text-center text-heading-4 layout:flex-1 ${WHOLE_PIXEL_HEIGHT}`}
      >
        <RichHeading root={root} />
      </p>
      <span className="flex justify-end layout:items-end">
        <QuoteIcon size={32} />
      </span>
    </blockquote>
  );
}

function WidePhoto({
  photo,
  className,
}: {
  photo: NonNullable<ReturnType<typeof mediaImageProps>>;
  className?: string;
}) {
  return (
    <Image
      {...photo}
      sizes="(min-width: 80rem) 75rem, 100vw"
      className={`aspect-square! w-full rounded-xxxlarge object-cover layout:aspect-[5/2]! ${className ?? ""}`}
    />
  );
}

export function FeatureGrid({
  block,
  actions = [],
}: {
  block: FeatureGridBlock;
  actions?: ReactNode[];
}) {
  const layout = layoutOf(block);
  const { background, backgroundImage, anchorId } = block.appearance;
  const onImage = background === "image";
  const ink = onImage ? INK.dark : INK.light;
  const backdrop = onImage ? media(backgroundImage) : null;
  const backdropSrc = backdrop ? mediaSrc(backdrop) : null;
  const top = media(block.topImage);
  const topPhoto = top ? mediaImageProps(top) : null;
  const bottom = media(block.bottomImage);
  const bottomPhoto = bottom ? mediaImageProps(bottom) : null;
  const quote = hasText(block.quote?.root) ? block.quote?.root : null;
  const surface = onImage
    ? "relative isolate overflow-hidden bg-deep-blue-500"
    : background === "muted"
      ? "relative bg-surface-subtle"
      : "relative bg-surface-page";
  const gap =
    layout === "letters"
      ? "gap-7xlarge"
      : topPhoto
        ? "gap-6xlarge"
        : "gap-6xlarge layout:gap-8xlarge";
  return (
    <section
      id={anchorId || undefined}
      data-block="featureGrid"
      data-section={anchorId || undefined}
      className={`px-4xlarge ${layout === "list" ? "py-6xlarge" : "py-7xlarge"} layout:px-none layout:py-10xlarge ${surface}`}
    >
      {backdrop && backdropSrc ? (
        <>
          <Image
            src={backdropSrc}
            alt={backdrop.alt}
            sizes="100vw"
            width={backdrop.width ?? 1920}
            height={backdrop.height ?? 868}
            className="absolute inset-none -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-none -z-10 bg-linear-to-b from-overlay-default/50 to-overlay-default/70" />
        </>
      ) : null}
      <div
        data-allow-clip={layout === "cards" || undefined}
        className={`mx-auto flex max-w-[75rem] flex-col ${gap}`}
      >
        {topPhoto ? (
          <div data-reveal className="layout:mb-xlarge">
            <WidePhoto photo={topPhoto} />
          </div>
        ) : null}
        <Heading
          heading={block.heading}
          layout={layout}
          centerOnMobile={
            layout === "cards" && block.heading.align === "split" && !topPhoto
          }
          ink={ink}
        />
        {layout === "cards" ? (
          <Cards
            block={block}
            tone={background === "default" ? "subtle" : "default"}
          />
        ) : (
          <ul
            className={`grid grid-cols-1 gap-none layout:gap-4xlarge ${COLUMNS[block.columns]}`}
          >
            {block.items.map((item, index) =>
              layout === "letters" ? (
                <LetterItem key={item.id ?? index} item={item} ink={ink} />
              ) : (
                <ListItem
                  key={item.id ?? index}
                  item={item}
                  marker={itemMarker(block.markerStyle, item, index)}
                />
              ),
            )}
          </ul>
        )}
        {bottomPhoto ? (
          <div data-reveal>
            <WidePhoto
              photo={bottomPhoto}
              className="layout:object-[50%_35.5%]"
            />
          </div>
        ) : null}
        {quote || actions.length > 0 ? (
          <>
            <div className={`-mb-px border-t ${BORDER_FAINT}`} />
            <div
              data-reveal
              className="flex flex-col gap-5xlarge layout:gap-7xlarge"
            >
              {quote ? <Quote root={quote} ink={ink} /> : null}
              {actions.length > 0 ? (
                <div className="flex flex-col items-center gap-xxlarge layout:flex-row layout:justify-center">
                  {actions}
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
