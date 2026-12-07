export const FIXTURE_TIMESTAMP = "2026-01-01T00:00:00.000Z";

const RANDOM_ID = /^[0-9a-f]{24}$/;

const UPLOAD_SUFFIX = /-[0-9a-f]{24}(?=\.pdf$)/;

const STAMPS = new Set(["createdAt", "updatedAt"]);

export function normaliseFixture<T>(value: T): T {
  const ids = new Map<string, string>();
  const walk = (entry: unknown, key?: string): unknown => {
    if (key === "filesize") return null;
    if (typeof entry === "string") {
      if (key && STAMPS.has(key)) return FIXTURE_TIMESTAMP;
      if (!RANDOM_ID.test(entry)) return entry.replace(UPLOAD_SUFFIX, "");
      if (!ids.has(entry)) {
        ids.set(entry, String(ids.size + 1).padStart(24, "0"));
      }
      return ids.get(entry);
    }
    if (Array.isArray(entry)) return entry.map((item) => walk(item));
    if (typeof entry !== "object" || entry === null) return entry;
    return Object.fromEntries(
      Object.entries(entry).map(([name, item]) => [name, walk(item, name)]),
    );
  };
  return walk(value) as T;
}

export function mediaFilenames(value: unknown): string[] {
  const names = new Set<string>();
  const walk = (entry: unknown) => {
    if (typeof entry !== "object" || entry === null) return;
    const { filename, mimeType } = entry as Record<string, unknown>;
    if (
      typeof filename === "string" &&
      typeof mimeType === "string" &&
      mimeType.startsWith("image/")
    ) {
      names.add(filename);
    }
    Object.values(entry).forEach(walk);
  };
  walk(value);
  return [...names].sort();
}

export function fixtureModule(
  layout: unknown,
  routes: unknown[],
  listings: unknown[],
  documents: unknown[],
  messages: unknown,
): string {
  return [
    'import type { SiteIrDocuments, SiteLayout, SiteMessages, SitePostListing, SiteRoute } from "@dilm/shared-types";',
    'import type { Saved } from "./saved";',
    `export const layout = ${JSON.stringify(layout)} satisfies SiteLayout;`,
    `export const routes = ${JSON.stringify(routes)} satisfies Saved<SiteRoute>[];`,
    `export const listings = ${JSON.stringify(listings)} satisfies { request: string; answer: Saved<SitePostListing> }[];`,
    `export const documents = ${JSON.stringify(documents)} satisfies { request: string; answer: Saved<SiteIrDocuments> }[];`,
    `export const messages = ${JSON.stringify(messages)} satisfies Saved<SiteMessages>;`,
    "",
  ].join("\n\n");
}
