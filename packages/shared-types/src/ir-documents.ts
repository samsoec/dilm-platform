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
