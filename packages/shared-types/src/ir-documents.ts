export const REPORT_DOCUMENT_TYPES = [
  "annual-report",
  "quarterly-report",
  "audited-financial",
  "news",
  "sustainability-report",
] as const;

export type IrDocumentsLayout = "list" | "grid";

export const IR_LIST_PAGE_SIZE = 5;

export const IR_GRID_PAGE_SIZE = 12;

export function resolveIrPageSize(
  layout: IrDocumentsLayout | null | undefined,
  pageSize: number | null | undefined,
): number {
  if (typeof pageSize === "number") return pageSize;
  return layout === "grid" ? IR_GRID_PAGE_SIZE : IR_LIST_PAGE_SIZE;
}

export const IR_DOCUMENT_TYPES = [
  "public-disclosure",
  ...REPORT_DOCUMENT_TYPES,
] as const;

export type IrDocumentType = (typeof IR_DOCUMENT_TYPES)[number];

export function irBlockTypes(
  layout: IrDocumentsLayout | null | undefined,
  chosen: readonly IrDocumentType[] | null | undefined,
): readonly IrDocumentType[] {
  if (chosen?.length) return chosen;
  return layout === "grid" ? REPORT_DOCUMENT_TYPES : IR_DOCUMENT_TYPES;
}

export function irDocumentsParams(
  chosen: readonly IrDocumentType[] | null | undefined,
): { types: string } {
  const types = chosen?.length ? chosen : IR_DOCUMENT_TYPES;
  return { types: [...types].sort().join(",") };
}
