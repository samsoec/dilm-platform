import { siteLinkKey, type PublicationHeroBlock } from "@dilm/shared-types";

import { siteHref } from "./hrefs";
import type { RenderContext } from "./types";

export type PublicationTab = { label: string; href: string; active: boolean };

export function publicationTabs(
  block: PublicationHeroBlock,
  context: RenderContext,
): { tabs: PublicationTab[]; searchAction: string } {
  const { locale, links, publicationPage, recordType, record } = context;
  const categories = (block.categories ?? []).flatMap((category) => {
    if (typeof category !== "object") return [];
    const href = links[siteLinkKey("categories", category.id)];
    return href && category.name
      ? [{ id: category.id, label: category.name, href }]
      : [];
  });
  const current = recordType === "category" ? record?.id : undefined;
  const all = publicationPage?.href
    ? [
        {
          label: block.allLabel || publicationPage.label,
          href: publicationPage.href,
          active: recordType !== "category",
        },
      ]
    : [];
  return {
    tabs: [
      ...all,
      ...categories.map(({ id, label, href }) => ({
        label,
        href,
        active: id === current,
      })),
    ].map((tab) => ({ ...tab, href: siteHref(locale, tab.href) })),
    searchAction: siteHref(locale, context.path),
  };
}
