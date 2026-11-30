import type { CollectionSlug, Payload, Where } from "payload";

import type {
  SiteScope,
  SiteSitemap,
  SiteSitemapEntry,
} from "@dilm/shared-types";

import { hasRedirect, refId } from "./pageRules";
import type { RoutableCollection, StoredRoute } from "./routeIndex";
import {
  PUBLISHED_ONLY,
  parseSiteScope,
  siteError,
  siteOk,
  tenantIdOf,
} from "./siteApi";
import { RECORDS } from "./siteRoute";

const CONTAINER_COLLECTIONS: readonly string[] = ["pages", "shared-pages"];

type Listed = {
  collection: RoutableCollection;
  id: string;
  paths: SiteSitemapEntry["alternates"];
};

function listedDocuments(rows: StoredRoute[]): Listed[] {
  const found = new Map<string, Listed>();
  for (const row of rows) {
    const id = refId(row.doc.value);
    if (!id) continue;
    const key = `${row.doc.relationTo}:${id}`;
    const entry = found.get(key) ?? {
      collection: row.doc.relationTo as RoutableCollection,
      id,
      paths: {},
    };
    entry.paths[row.locale as SiteScope["locale"]] = row.path;
    found.set(key, entry);
  }
  return [...found.values()];
}

async function publishedPages(
  payload: Payload,
  collection: string,
  documents: Listed[],
): Promise<Set<string>> {
  const ids = documents
    .filter((entry) => entry.collection === collection)
    .map((entry) => entry.id);
  if (ids.length === 0) return new Set();
  const { docs } = await payload.find({
    collection: collection as CollectionSlug,
    where: { and: [{ id: { in: ids } }, PUBLISHED_ONLY] },
    select: { redirectTo: true } as never,
    draft: false,
    trash: false,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  return new Set(
    (docs as unknown as ({ id: number } & Parameters<typeof hasRedirect>[0])[])
      .filter((doc) => !hasRedirect(doc))
      .map((doc) => String(doc.id)),
  );
}

async function templatedRecordTypes(
  payload: Payload,
  tenantId: number,
): Promise<Set<string>> {
  const find = (collection: CollectionSlug, where: Where[]) =>
    payload.find({
      collection,
      where: { and: [PUBLISHED_ONLY, ...where] },
      select: { recordType: true } as never,
      draft: false,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    });
  const [shared, own] = await Promise.all([
    find("shared-detail-templates", []),
    find("detail-templates", [{ tenant: { equals: tenantId } }]),
  ]);
  const keys = (docs: unknown[], isShared: boolean) =>
    (docs as { recordType: string }[]).map(
      (doc) => `${isShared}:${doc.recordType}`,
    );
  return new Set([...keys(shared.docs, true), ...keys(own.docs, false)]);
}

export async function readSiteSitemap(
  payload: Payload,
  scope: SiteScope,
): Promise<SiteSitemap | null> {
  const tenantId = await tenantIdOf(payload, scope.tenant);
  if (tenantId === null) return null;
  const { docs } = await payload.find({
    collection: "routes",
    where: {
      or: [{ tenant: { exists: false } }, { tenant: { equals: tenantId } }],
    },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  const documents = listedDocuments(docs as unknown as StoredRoute[]).filter(
    (entry) => entry.paths[scope.locale],
  );
  const [templated, ...pages] = await Promise.all([
    templatedRecordTypes(payload, tenantId),
    ...CONTAINER_COLLECTIONS.map(async (collection) => ({
      collection,
      ids: await publishedPages(payload, collection, documents),
    })),
  ]);
  const entries = documents
    .filter(({ collection, id }) => {
      const record = RECORDS[collection];
      if (record) {
        return templated.has(`${record.shared}:${record.recordType}`);
      }
      return pages.some(
        (group) => group.collection === collection && group.ids.has(id),
      );
    })
    .map((entry) => ({
      path: entry.paths[scope.locale] as string,
      alternates: entry.paths,
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
  return { ...scope, entries };
}

export async function handleSiteSitemap(
  request: Request,
  connect: () => Promise<Payload>,
): Promise<Response> {
  const scope = parseSiteScope(new URL(request.url));
  if (scope instanceof Response) return scope;
  try {
    const found = await readSiteSitemap(await connect(), scope);
    return found
      ? siteOk(found)
      : siteError("not-found", "This company is not set up.");
  } catch (error) {
    console.error("The site sitemap read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}
