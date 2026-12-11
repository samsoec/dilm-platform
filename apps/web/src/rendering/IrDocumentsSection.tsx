import {
  irBlockTypes,
  resolveIrPageSize,
  type IrDocumentsBlock,
} from "@dilm/shared-types";

import { IrDocumentGrid } from "@/components/sections/IrDocumentGrid";
import { IrDocumentList } from "@/components/sections/IrDocumentList";
import { JobListingHeading } from "@/components/sections/JobListingHeading";
import { getIrDocuments } from "@/content/client";

import { irDocumentCards, irDocumentTabs, pageOf } from "./irDocumentCards";
import { listingPageHref } from "./listingCards";
import type { BlockProps } from "./types";

export async function IrDocumentsSection({
  block,
  context,
}: BlockProps<IrDocumentsBlock>) {
  const { tenant, locale, draft } = context;
  const types = irBlockTypes(block.layout, block.documentTypes);
  const { items } = await getIrDocuments({ tenant, locale, types }, { draft });
  const pageSize = resolveIrPageSize(block.layout, block.pageSize);
  if (block.layout === "grid") {
    return (
      <section data-block="irDocuments" data-company={tenant}>
        <IrDocumentGrid
          locale={locale}
          path={context.path}
          heading={<JobListingHeading heading={block.heading} fullWidth />}
          tabs={irDocumentTabs(items, types, locale)}
          pageSize={pageSize}
          emptyState={block.emptyState}
        />
      </section>
    );
  }
  const cards = irDocumentCards(items, locale);
  const pageCount = Math.ceil(cards.length / pageSize);
  const page = pageOf(context.query?.page, pageCount);
  return (
    <section data-block="irDocuments" data-company={tenant}>
      <IrDocumentList
        locale={locale}
        heading={block.heading}
        items={cards.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        emptyState={block.emptyState}
        pageCount={pageCount}
        hrefForPage={(next) => listingPageHref(context.path, "", next)}
      />
    </section>
  );
}
