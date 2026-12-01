import type { SiteMedia } from "@dilm/shared-types";

import type { Locale } from "@/tenant/locales";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { PlaceholderIcon } from "../icons";

import { CardLink, CardPhoto, Reveal } from "./CardLink";
import type { CardHeadingLevel } from "./CardSurface";

const TITLE = "font-inter text-[1.5rem] leading-[2.125rem] font-semibold";

export type ProductStat = { label: string; value: string };

type ProductImageCardProps = {
  photo: SiteMedia | null;
  name: string;
  headingLevel?: CardHeadingLevel;
  stats: ProductStat[];
  actionLabel: string;
  href: string;
  locale: Locale;
  lifted?: boolean;
};

function ProductImageCard({
  eyebrow,
  compactLabelsOnHover,
  photo,
  name,
  headingLevel = 3,
  stats,
  actionLabel,
  href,
  locale,
  lifted,
}: ProductImageCardProps & {
  eyebrow?: string;
  compactLabelsOnHover: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const labelClass = compactLabelsOnHover
    ? "text-caption-1 lift:text-caption-2"
    : "text-caption-1";
  return (
    <CardLink
      href={href}
      locale={locale}
      lifted={lifted}
      className="aspect-square overflow-hidden"
    >
      <CardPhoto
        photo={photo}
        fill="bg-dark-indigo-500"
        sizes="(min-width: 768px) 560px, 100vw"
      />
      <div
        aria-hidden
        className="absolute inset-[0] bg-linear-to-t from-overlay-default to-transparent"
      />
      <div className="absolute inset-x-4xlarge bottom-4xlarge text-text-invert">
        <div className="flex flex-col gap-5xlarge">
          {eyebrow ? (
            <div className="flex h-[3.5rem] flex-col gap-xlarge">
              <p className={`text-caption-1 opacity-70 ${WHOLE_PIXEL_HEIGHT}`}>
                {eyebrow}
              </p>
              <Heading className={TITLE}>{name}</Heading>
            </div>
          ) : (
            <Heading className={TITLE}>{name}</Heading>
          )}
          <dl className="flex items-stretch gap-5xlarge">
            {stats.map((stat, index) => (
              <div key={stat.label} className="contents">
                {index > 0 ? (
                  <span
                    aria-hidden
                    className="w-px bg-border-default opacity-30"
                  />
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col gap-large">
                  <dt
                    className={`${labelClass} opacity-70 ${WHOLE_PIXEL_HEIGHT}`}
                  >
                    {stat.label}
                  </dt>
                  <dd className="font-inter text-[1.125rem] leading-[1.75rem] font-semibold">
                    {stat.value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
        <Reveal>
          <span className="mt-5xlarge flex h-[1.625rem] w-fit items-center gap-xlarge rounded-xlarge text-action-1">
            {actionLabel}
            <PlaceholderIcon size={20} />
          </span>
        </Reveal>
      </div>
    </CardLink>
  );
}

export function ProductFeatureCard({
  eyebrow,
  ...props
}: ProductImageCardProps & { eyebrow: string }) {
  return (
    <ProductImageCard
      {...props}
      eyebrow={eyebrow}
      compactLabelsOnHover={false}
    />
  );
}

export function ProductHighlightCard(props: ProductImageCardProps) {
  return <ProductImageCard {...props} compactLabelsOnHover />;
}
