import type { SiteMedia } from "@dilm/shared-types";
import { Fragment } from "react";

import type { Locale } from "@/tenant/locales";

import { Button } from "../Button";
import {
  ArticleCard,
  FeaturedArticleCard,
  RelatedArticleItem,
} from "../cards/ContentCards";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { SearchIcon } from "../icons";
import { Pagination } from "../Pagination";

export type ListingCard = {
  href: string;
  photo: SiteMedia | null;
  category: string;
  title: string;
  description: string;
  date: string;
};

export type ListingHighlight = {
  href: string;
  category: string;
  title: string;
  date: string;
};

export type ListingResults = { text: string; strong: string[] };

export type ListingEmpty = {
  title: string;
  description: string;
  button: { label: string; href: string; newTab: boolean } | null;
  buttonStyle: "primary" | "light" | "text";
};

const EMPTY_BUTTON = {
  primary: { kind: "secondary", variant: "invert" },
  light: { kind: "primary", variant: "default" },
  text: { kind: "link", variant: "invert" },
} as const;

function escaped(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Emphasised({ text, strong }: ListingResults) {
  const values = strong.filter(Boolean);
  if (values.length === 0) return text;
  const parts = text.split(new RegExp(`(${values.map(escaped).join("|")})`));
  return parts.map((part, index) =>
    values.includes(part) ? (
      <strong key={index} className="font-semibold text-text-default">
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function PostListing({
  locale,
  results,
  featured,
  items,
  page,
  pageCount,
  hrefForPage,
  highlights,
  highlightsLabel,
  empty,
}: {
  locale: Locale;
  results: ListingResults | null;
  featured: ListingCard | null;
  items: ListingCard[];
  page: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
  highlights: ListingHighlight[];
  highlightsLabel: string;
  empty: ListingEmpty | null;
}) {
  return (
    <section
      data-block="postListing"
      className="bg-surface-subtle px-[0.9375rem] py-[2.5rem] layout:px-none layout:pt-none layout:pb-[5rem]"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col gap-[2rem] layout:grid layout:grid-cols-[47.5rem_22.5rem] layout:justify-between layout:gap-x-[5rem]"
      >
        <div className="flex min-w-0 flex-col gap-[2rem] px-[5px] layout:col-start-1 layout:px-none layout:pt-[8rem]">
          {results ? (
            <p className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}>
              <Emphasised {...results} />
            </p>
          ) : null}
          {empty ? (
            <div className="flex flex-col items-center gap-[2rem] text-center">
              <span className="flex size-[4rem] items-center justify-center text-icon-default">
                <SearchIcon size={52} />
              </span>
              <div className="flex w-full flex-col items-center gap-[1rem]">
                <h2
                  className={`w-full text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {empty.title}
                </h2>
                {empty.description ? (
                  <p
                    className={`w-full text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
                  >
                    <span className="mx-auto line-clamp-2 max-w-[26.5rem]">
                      {empty.description}
                    </span>
                  </p>
                ) : null}
              </div>
              {empty.button ? (
                <Button
                  {...EMPTY_BUTTON[empty.buttonStyle]}
                  href={empty.button.href}
                  locale={locale}
                  newTab={empty.button.newTab}
                >
                  {empty.button.label}
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-[1.25rem]">
                {featured ? (
                  <FeaturedArticleCard
                    {...featured}
                    headingLevel={2}
                    locale={locale}
                  />
                ) : null}
                <div className="flex flex-col gap-[1.25rem]">
                  {items.map((item) => (
                    <ArticleCard
                      key={item.href}
                      {...item}
                      layout="horizontal"
                      headingLevel={2}
                      locale={locale}
                    />
                  ))}
                </div>
              </div>
              <Pagination
                locale={locale}
                current={page}
                total={pageCount}
                hrefForPage={hrefForPage}
                roomy
              />
            </>
          )}
        </div>
        {highlights.length > 0 ? (
          <>
            <hr className="mx-[5px] border-t border-border-default layout:hidden" />
            <div className="layout:col-start-2 layout:row-start-1 layout:self-start layout:pt-[8rem]">
              <nav
                aria-label={highlightsLabel}
                className="flex flex-col gap-[2rem]"
              >
                {highlights.map((item, index) => (
                  <RelatedArticleItem
                    key={item.href}
                    {...item}
                    index={index + 1}
                    headingLevel={3}
                    locale={locale}
                  />
                ))}
              </nav>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
