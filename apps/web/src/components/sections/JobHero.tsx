import { MarkerIcon } from "@/components/icons";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import { Breadcrumb, type Crumb } from "../Breadcrumb";
import { WHOLE_PIXEL_HEIGHT } from "../classes";

export type JobHeroData = {
  title: string;
  summary: string;
  department: string;
  experience: string;
  jobType: string;
  location: string;
  postedDate: string;
};

export type JobHeroLabels = {
  department: string;
  experience: string;
  jobType: string;
  location: string;
  postedDate: string;
};

const FACTS = [
  "department",
  "experience",
  "jobType",
  "location",
  "postedDate",
] as const;

export function jobHeroDate(locale: Locale, value: string | null | undefined) {
  const stamp = value ? new Date(value) : null;
  if (!stamp || Number.isNaN(stamp.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(stamp);
}

export function jobHeroLevel(locale: Locale, key: string | null | undefined) {
  if (!key) return "";
  const levels: Record<string, string> = getDictionary(locale).jobs.experience;
  return levels[key] ?? key;
}

export function JobHero({
  data,
  labels,
  locale,
  crumbs,
}: {
  data: JobHeroData;
  labels: Partial<JobHeroLabels>;
  locale: Locale;
  crumbs: Crumb[];
}) {
  const tall = WHOLE_PIXEL_HEIGHT;
  const facts = FACTS.filter((key) => data[key]);
  return (
    <section
      data-block="recordHero"
      data-section="hero-detail-career"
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
            {data.title ? (
              <h1 className={`text-heading-2 text-text-default ${tall}`}>
                {data.title}
              </h1>
            ) : null}
          </div>
          {data.summary ? (
            <p className={`text-body-1 text-text-subtle ${tall}`}>
              {data.summary}
            </p>
          ) : null}
        </div>
        {facts.length > 0 ? (
          <>
            <hr className="border-t border-border-default" />
            <dl className="grid grid-cols-2 gap-x-4xlarge gap-y-4xlarge layout:grid-cols-5 layout:gap-x-xxlarge">
              {facts.map((key) => (
                <div key={key} className="flex flex-col gap-xlarge">
                  {labels[key] ? (
                    <dt
                      className={`text-caption-2 uppercase text-text-subtle ${tall}`}
                    >
                      {labels[key]}
                    </dt>
                  ) : null}
                  <dd
                    className={`flex items-center gap-xlarge text-body-2-bold text-text-default ${tall}`}
                  >
                    {key === "location" ? (
                      <MarkerIcon size={20} className="shrink-0" />
                    ) : null}
                    <span>{data[key]}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
      </div>
    </section>
  );
}
