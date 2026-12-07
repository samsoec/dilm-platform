import type { IrDocumentsBlock } from "@dilm/shared-types";

import type { Locale } from "@/tenant/locales";

import { ArticleCard } from "../cards/ContentCards";
import { Pagination } from "../Pagination";
import { JobListingHeading } from "./JobListingHeading";
import type { ListingCard } from "./PostListing";

export function IrDocumentList({
  locale,
  heading,
  items,
  page,
  pageCount,
  hrefForPage,
}: {
  locale: Locale;
  heading: IrDocumentsBlock["heading"];
  items: ListingCard[];
  page: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
}) {
  return (
    <div className="flex flex-col gap-[2rem] layout:gap-[2.5rem]">
      <div data-reveal className="empty:hidden">
        <JobListingHeading heading={heading} balanced />
      </div>
      {items.length > 0 ? (
        <div
          data-reveal-stagger
          data-cards
          className="flex flex-col gap-[1.25rem]"
        >
          {items.map((item) => (
            <ArticleCard
              key={item.href}
              {...item}
              file
              borderless
              layout="horizontal"
              headingLevel={3}
              locale={locale}
            />
          ))}
        </div>
      ) : null}
      {pageCount > 1 ? (
        <div data-reveal>
          <Pagination
            locale={locale}
            current={page}
            total={pageCount}
            hrefForPage={hrefForPage}
            roomy
          />
        </div>
      ) : null}
    </div>
  );
}
