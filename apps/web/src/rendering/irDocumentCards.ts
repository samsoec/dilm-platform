import type { IrDocumentType, SiteIrDocument } from "@dilm/shared-types";

import type { IrDocumentTab } from "@/components/sections/IrDocumentGrid";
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

export function irDocumentTabs(
  documents: SiteIrDocument[],
  types: readonly IrDocumentType[],
  locale: Locale,
): IrDocumentTab[] {
  const { tabs } = getDictionary(locale).documents;
  return types.map((type) => ({
    id: type,
    label: tabs[type],
    cards: documents.flatMap((document) =>
      document.documentType === type && document.filename
        ? [
            {
              href: documentHref(document.filename),
              photo: document.coverImage,
              title: document.title,
            },
          ]
        : [],
    ),
  }));
}

export function pageOf(
  requested: string | undefined,
  pageCount: number,
): number {
  const page = Number(requested);
  return Number.isInteger(page) && page > 1
    ? Math.max(1, Math.min(page, pageCount))
    : 1;
}
