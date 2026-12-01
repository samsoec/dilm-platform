import { PREVIEW_PATH } from "@dilm/runtime-config/preview";
import {
  LISTING_LABELS,
  LISTING_STATES,
  TENANT_NAMES,
  TENANT_SLUGS,
  listingQuery,
  type SiteSitemapEntry,
  type TenantSlug,
} from "@dilm/shared-types";

import { localizedHref } from "@/i18n";
import { previewHref } from "@/preview/links";
import { LOCALES, type Locale } from "@/tenant/locales";

import { switchLocaleHref } from "./LanguageSwitch";

export type PreviewBarProps = {
  tenant: TenantSlug;
  locale: Locale;
  path: string;
  itemName: string;
  shared: boolean;
  listing: boolean;
  stamp: string;
  q?: string;
  alternates?: SiteSitemapEntry["alternates"];
};

const LINK =
  "rounded-medium px-xlarge py-small transition-interactive focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-current";

type Option = { key: string; label: string; href: string; current: boolean };

function Choices({ label, options }: { label: string; options: Option[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-medium">
        {options.map((option) => (
          <li key={option.key}>
            <a
              href={option.href}
              aria-current={option.current ? "true" : undefined}
              className={`${LINK} ${
                option.current
                  ? "bg-neutral-0 text-text-default"
                  : "hover:bg-neutral-700"
              }`}
            >
              {option.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PreviewBar({
  tenant,
  locale,
  path,
  itemName,
  shared,
  listing,
  stamp,
  q,
  alternates,
}: PreviewBarProps) {
  const here = localizedHref(locale, path);
  const switchHref = (site: TenantSlug) => {
    const query = new URLSearchParams({ site, path: here });
    if (q) query.set("q", q);
    return `${PREVIEW_PATH}/switch?${query}`;
  };
  return (
    <aside
      aria-label="Draft preview"
      data-preview-bar
      className="sticky top-0 z-50 flex flex-wrap items-center gap-x-5xlarge gap-y-xlarge bg-neutral-900 px-xxxlarge py-xxlarge text-body-3 text-text-invert"
    >
      <strong className="rounded-medium bg-surface-warning-bold px-xlarge py-small text-text-default">
        DRAFT PREVIEW
      </strong>
      <span data-preview-item>{itemName}</span>
      {shared ? (
        <Choices
          label="Preview site"
          options={TENANT_SLUGS.map((site) => ({
            key: site,
            label: TENANT_NAMES[site],
            href:
              site === tenant ? previewHref(here, stamp, q) : switchHref(site),
            current: site === tenant,
          }))}
        />
      ) : (
        <span>{TENANT_NAMES[tenant]}</span>
      )}
      <Choices
        label="Preview language"
        options={LOCALES.map((option) => ({
          key: option,
          label: option.toUpperCase(),
          href: previewHref(
            switchLocaleHref(path, option, alternates),
            stamp,
            q,
          ),
          current: option === locale,
        }))}
      />
      {listing ? (
        <Choices
          label="Listing state"
          options={LISTING_STATES.map((state) => ({
            key: state,
            label: LISTING_LABELS[state],
            href: previewHref(here, stamp, listingQuery(state)),
            current:
              state === "search"
                ? Boolean(q) && q !== listingQuery("none")
                : q === listingQuery(state),
          }))}
        />
      ) : null}
      <a
        href={`${PREVIEW_PATH}/exit?${new URLSearchParams({ path: here })}`}
        className={`${LINK} ml-auto underline underline-offset-(--spacing-medium)`}
      >
        Exit preview
      </a>
    </aside>
  );
}
