import type { ArticleHeaderBlock } from "@dilm/shared-types";

import { formatDate } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import { Breadcrumb, type Crumb } from "../Breadcrumb";
import { WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "../classes";
import { RichHeading } from "../shell/RichHeading";

export function ArticleHeader({
  block,
  locale,
  crumbs,
}: {
  block: ArticleHeaderBlock;
  locale: Locale;
  crumbs: Crumb[];
}) {
  const { heading, metaLabel, lastUpdatedLabel, lastUpdated } = block;
  const date = new Date(lastUpdated);
  const stamp = Number.isNaN(date.getTime())
    ? null
    : formatDate(locale, date, { dateStyle: "medium", timeZone: "UTC" });
  const dated =
    stamp === null
      ? null
      : lastUpdatedLabel
        ? `${lastUpdatedLabel} ${stamp}`
        : stamp;
  const tall = `${WHOLE_PIXEL_HEIGHT}`;
  return (
    <section
      data-block="articleHeader"
      data-section="hero-detail-article"
      className="bg-surface-page px-4xlarge pt-11xlarge layout:px-none layout:pt-[11.25rem]"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge"
      >
        <div className="flex flex-col gap-5xlarge">
          <div className="flex flex-col gap-4xlarge">
            {crumbs.length > 0 ? (
              <Breadcrumb locale={locale} items={crumbs} tone="default" />
            ) : null}
            {heading.eyebrow ? (
              <p className={`text-caption-1 uppercase text-text-brand ${tall}`}>
                {heading.eyebrow}
              </p>
            ) : null}
            {heading.title ? (
              <h1 className={`text-heading-2 text-text-default ${tall}`}>
                <RichHeading root={heading.title.root} />
              </h1>
            ) : null}
          </div>
          {heading.description ? (
            <p className={`text-body-1 text-text-subtle ${tall}`}>
              {heading.description}
            </p>
          ) : null}
        </div>
        <hr className="border-t border-border-default" />
        {metaLabel || dated ? (
          <div className="flex items-center justify-between gap-xxxlarge">
            {metaLabel ? (
              <p
                data-allow-clip
                className={`max-w-full overflow-hidden text-caption-1 uppercase text-text-brand ${tall} ${WHOLE_PIXEL_WIDTH}`}
              >
                <span className="mr-negative-small block">{metaLabel}</span>
              </p>
            ) : null}
            {dated ? (
              <p className={`text-body-3 text-text-subtle opacity-70 ${tall}`}>
                {dated}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
