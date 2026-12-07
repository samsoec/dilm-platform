import type { TimelineBlock } from "@dilm/shared-types";

import { WHOLE_PIXEL_HEIGHT } from "../classes";

type Entry = TimelineBlock["entries"][number];
type Event = NonNullable<Entry["events"]>[number];

type Point =
  | { kind: "event"; key: string; event: Event }
  | { kind: "year"; key: string; entry: Entry };

export function timelinePoints(entries: Entry[]): Point[] {
  return entries.flatMap((entry, index) => {
    const key = entry.id ?? String(index);
    return [
      ...(entry.events ?? []).map((event, position): Point => ({
        kind: "event",
        key: event.id ?? `${key}-${position}`,
        event,
      })),
      { kind: "year", key, entry } satisfies Point,
    ];
  });
}

function Banner({ banner }: { banner: TimelineBlock["banner"] }) {
  const { eyebrow, title, description, periodLabel } = banner ?? {};
  if (!eyebrow && !title && !description && !periodLabel) return null;
  return (
    <div
      data-reveal
      className="flex flex-col gap-4xlarge rounded-xxxlarge bg-surface-brand p-4xlarge layout:gap-5xlarge layout:px-6xlarge layout:py-7xlarge layout:text-center"
    >
      {eyebrow || title ? (
        <div className="flex flex-col gap-xxxlarge layout:gap-4xlarge">
          {eyebrow ? (
            <p
              className={`text-caption-1 text-text-disabled ${WHOLE_PIXEL_HEIGHT}`}
            >
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2
              className={`text-heading-3 text-text-invert ${WHOLE_PIXEL_HEIGHT}`}
            >
              {title}
            </h2>
          ) : null}
        </div>
      ) : null}
      {description ? (
        <p
          className={`w-full max-w-[51.25rem] self-center text-body-2 text-text-invert opacity-70 ${WHOLE_PIXEL_HEIGHT}`}
        >
          {description}
        </p>
      ) : null}
      {periodLabel ? (
        <p
          className={`text-body-1-bold text-text-invert opacity-70 ${WHOLE_PIXEL_HEIGHT}`}
        >
          {periodLabel}
        </p>
      ) : null}
    </div>
  );
}

function Line({ points, joined }: { points: number; joined: boolean }) {
  return (
    <li
      aria-hidden
      style={{ gridRow: `auto / ${points}` }}
      className={`pointer-events-none absolute left-[2.5rem] w-[0px] layout:left-1/2 ${joined ? "top-none layout:-top-small" : "top-[2.5rem]"} ${points > 1 ? "bottom-[-4.5rem] layout:bottom-[-3.875rem]" : "bottom-[-2.5rem]"}`}
    >
      <svg className="block h-full w-[0px] overflow-visible">
        <line y2="100%" strokeWidth={3} className="stroke-border-default" />
      </svg>
    </li>
  );
}

function Marker({ year }: { year?: string }) {
  return (
    <div
      className={`col-start-1 row-start-1 flex size-[5rem] items-center justify-center rounded-xxxlarge layout:col-start-2 ${year ? "bg-surface-brand-subtle" : ""}`}
    >
      {year ? (
        <p
          className={`max-w-full min-w-[3rem] text-center text-body-1-bold text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
        >
          {year}
        </p>
      ) : (
        <span
          aria-hidden
          className="size-[1.5rem] rounded-full bg-surface-brand"
        />
      )}
    </div>
  );
}

function Row({ point, left }: { point: Point; left: boolean }) {
  const year = point.kind === "year" ? point.entry : null;
  const description =
    point.kind === "year" ? point.entry.description : point.event.description;
  return (
    <li
      data-reveal
      className="relative grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-4xlarge layout:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)] layout:items-center layout:gap-x-5xlarge"
    >
      <Marker year={year?.year} />
      <div
        className={`col-start-2 row-start-1 flex flex-col gap-xlarge ${left ? "layout:col-start-1 layout:text-right" : "layout:col-start-3"}`}
      >
        {point.kind === "event" ? (
          <p
            className={`text-caption-1 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {point.event.dateLabel}
          </p>
        ) : year?.title ? (
          <h3
            className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {year.title}
          </h3>
        ) : null}
        {description ? (
          <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
            {description}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function Timeline({ block }: { block: TimelineBlock }) {
  const points = timelinePoints(block.entries ?? []);
  const { eyebrow, title, description, periodLabel } = block.banner ?? {};
  const joined = Boolean(eyebrow || title || description || periodLabel);
  return (
    <section
      data-block="timeline"
      data-section="our-journey-timeline"
      className="bg-surface-page px-4xlarge py-7xlarge layout:px-none layout:py-10xlarge"
    >
      <div className="mx-auto max-w-[75rem]">
        <Banner banner={block.banner} />
        {points.length > 0 ? (
          <ol
            className={`relative grid grid-cols-1 gap-6xlarge layout:gap-5xlarge ${joined ? "pt-6xlarge layout:pt-5xlarge" : ""}`}
          >
            {joined || points.length > 1 ? (
              <Line points={points.length} joined={joined} />
            ) : null}
            {points.map((point, index) => (
              <Row key={point.key} point={point} left={index % 2 === 0} />
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
