import type { SiteIrDocument } from "@dilm/shared-types";

import type { ListingCard } from "@/components/sections/PostListing";
import { formatDate, getDictionary } from "@/i18n";
import { documentHref } from "@/images/mediaImage";
import type { Locale } from "@/tenant/locales";

export function irDocumentCards(
  documents: SiteIrDocument[],
  locale: Locale,
): ListingCard[] {
  const { types } = getDictionary(locale).documents;
  return documents.flatMap((document) =>
    document.filename
      ? [
          {
            href: documentHref(document.filename),
            photo: document.coverImage,
            category: types[document.documentType],
            title: document.title,
            description: document.summary ?? "",
            date: formatDate(locale, new Date(document.publishedDate), {
              dateStyle: "medium",
              timeZone: "UTC",
            }),
          },
        ]
      : [],
  );
}

export function pageOf(
  requested: string | undefined,
  pageCount: number,
): number {
  const page = Number(requested);
  return Number.isInteger(page) && page > 1 ? Math.min(page, pageCount) : 1;
}
