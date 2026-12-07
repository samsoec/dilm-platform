import { resolveIrPageSize, type IrDocumentsBlock } from "@dilm/shared-types";

import { IrDocumentList } from "@/components/sections/IrDocumentList";
import { getIrDocuments } from "@/content/client";

import { irDocumentCards, pageOf } from "./irDocumentCards";
import { listingPageHref } from "./listingCards";
import { StubBlock } from "./StubBlock";
import type { BlockProps } from "./types";

export async function IrDocumentsSection({
  block,
  context,
}: BlockProps<IrDocumentsBlock>) {
  // TODO(DILM-282): build the grid layout.
  if (block.layout === "grid") {
    return <StubBlock block={block} context={context} />;
  }
  const { tenant, locale, draft } = context;
  const { items } = await getIrDocuments(
    { tenant, locale, types: block.documentTypes },
    { draft },
  );
  const cards = irDocumentCards(items, locale);
  const pageSize = resolveIrPageSize(block.layout, block.pageSize);
  const pageCount = Math.ceil(cards.length / pageSize);
  const page = pageOf(context.query?.page, pageCount);
  return (
    <section data-block="irDocuments" data-company={tenant}>
      <IrDocumentList
        locale={locale}
        heading={block.heading}
        items={cards.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageCount={pageCount}
        hrefForPage={(next) => listingPageHref(context.path, "", next)}
      />
    </section>
  );
}
