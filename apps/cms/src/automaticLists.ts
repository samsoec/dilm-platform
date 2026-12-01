export type ListedCollection = "products" | "solutions" | "jobs" | "posts";

const AUTOMATIC_LISTS: Record<
  string,
  { collection: ListedCollection; source?: string }
> = {
  productShowcase: { collection: "products", source: "all" },
  solutionShowcase: { collection: "solutions", source: "all" },
  jobShowcase: { collection: "jobs", source: "latest" },
  jobListing: { collection: "jobs" },
  postShowcase: { collection: "posts", source: "latest" },
};

export const LIST_REF = "list";

export function automaticList(row: unknown): ListedCollection | null {
  const block = row as
    { blockType?: string; source?: string | null } | null | undefined;
  const list = AUTOMATIC_LISTS[block?.blockType ?? ""];
  if (!list) return null;
  return !list.source || block?.source === list.source ? list.collection : null;
}

function listedBy(row: unknown): ListedCollection | null {
  const blockType = (row as { blockType?: string } | null)?.blockType;
  return blockType === "postListing" ? "posts" : automaticList(row);
}

export function listedCollections(layout: unknown): ListedCollection[] {
  if (!Array.isArray(layout)) return [];
  return [...new Set(layout.flatMap((row) => listedBy(row) ?? []))];
}
