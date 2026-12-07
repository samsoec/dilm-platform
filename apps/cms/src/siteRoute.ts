import type {
  CollectionSlug,
  Field,
  Payload,
  PopulateType,
  Where,
} from "payload";

import {
  layoutTag,
  parentSitePath,
  renderTokens,
  routeTag,
  siteLinkKey,
  type DetailRecordType,
  type SiteMenuItem,
  type SiteRedirectLookup,
  type SiteRoute,
  type SiteRouteKind,
  type SiteScope,
  type TokenRecord,
  SITE_LOCALES,
  type SiteRouteContext,
} from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import type { ListedCollection } from "./automaticLists";
import {
  CARD_DEPTH,
  REFERENCE_COLLECTIONS,
  idOf,
  type Ref,
} from "./fields/link";
import { resolveLink } from "./fields/linkResolve";
import { hasRedirect } from "./pageRules";
import { REDIRECTS_SLUG } from "./redirects";
import { cardFor, type RecordCollection, type RecordDoc } from "./recordCards";
import { ROUTABLE_COLLECTIONS, type RoutableCollection } from "./routeIndex";
import { withCompanies } from "./siteCompanies";
import { neighbourPosts, withLists } from "./siteLists";
import { readSitePublicationPage } from "./sitePublication";
import {
  heroCrumbs,
  highlightDocs,
  type BasePageCrumb,
  type NeighbourPost,
} from "./templateRender";

export const SITE_ROUTE_MAX_READS = 14;

type Data = Record<string, unknown>;

const KINDS: Record<RoutableCollection, SiteRouteKind> = {
  pages: "page",
  "shared-pages": "shared-page",
  products: "product",
  solutions: "solution",
  jobs: "job",
  posts: "post",
  categories: "category",
};

export const RECORDS: Partial<
  Record<
    RoutableCollection,
    { recordType: DetailRecordType; shared: boolean; base?: string }
  >
> = {
  products: { recordType: "product", shared: true, base: "shared-pages" },
  solutions: { recordType: "solution", shared: true, base: "shared-pages" },
  jobs: { recordType: "job", shared: false, base: "pages" },
  posts: { recordType: "post", shared: false },
  categories: { recordType: "category", shared: false },
};

const TENANT_COLLECTIONS: readonly string[] = ["pages", "jobs", "posts"];

const LINK_FIELD = "reference";

const INTERNAL_KEYS = ["layout", "updatedBy", "trashedBy"] as const;

const ROUTE_POPULATE = {
  ...Object.fromEntries(
    ROUTABLE_COLLECTIONS.map((collection) => [collection, { path: true }]),
  ),
  pages: { title: true },
  "shared-pages": { title: true },
  tenants: { slug: true },
};

const listing = { path: true, _status: true, deletedAt: true, tenant: true };

export const SITE_ROUTE_POPULATE = {
  pages: { ...listing, title: true },
  "shared-pages": {
    title: true,
    path: true,
    _status: true,
    deletedAt: true,
  },
  products: {
    ...listing,
    name: true,
    productGroup: true,
    shortDescription: true,
    image: true,
    formula: true,
    casNumber: true,
    variants: { name: true },
  },
  solutions: {
    ...listing,
    name: true,
    industryLabel: true,
    shortDescription: true,
    image: true,
    supportingProducts: true,
  },
  jobs: {
    ...listing,
    title: true,
    summary: true,
    department: true,
    jobType: true,
    location: true,
    status: true,
    closingDate: true,
  },
  posts: {
    ...listing,
    title: true,
    primaryCategory: true,
    publishedAt: true,
    coverImage: true,
    excerpt: true,
  },
  categories: { path: true, name: true, description: true, coverImage: true },
  media: {
    alt: true,
    url: true,
    filename: true,
    mimeType: true,
    width: true,
    height: true,
    sizes: true,
    deletedAt: true,
  },
  documents: {
    title: true,
    url: true,
    filename: true,
    filesize: true,
    deletedAt: true,
  },
  tenants: { name: true, slug: true, domain: true },
};

export type SiteRouteOptions = { draft?: boolean };

type Reading = {
  payload: Payload;
  scope: SiteScope;
  draft: boolean;
};

type Hit = {
  collection: RoutableCollection;
  id: string;
  shared: boolean;
  base: BasePageCrumb;
};

type Row = {
  path: string;
  tenant?: unknown;
  doc: { relationTo: string; value: Ref | Data };
};

function isData(value: unknown): value is Data {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ownTenant(scope: SiteScope): Where {
  return { "tenant.slug": { equals: scope.tenant } };
}

async function lookUpRoute(
  { payload, scope }: Reading,
  path: string,
): Promise<Hit | null> {
  const parent = parentSitePath(path);
  const { docs } = await payload.find({
    collection: "routes",
    where: {
      and: [
        { locale: { equals: scope.locale } },
        { path: { in: [...new Set([path, parent])] } },
        { or: [{ tenant: { exists: false } }, ownTenant(scope)] },
      ],
    },
    locale: scope.locale,
    fallbackLocale: "en",
    depth: 1,
    populate: ROUTE_POPULATE as unknown as PopulateType,
    pagination: false,
    overrideAccess: true,
  });
  const rows = docs as unknown as Row[];
  const row = rows.find((candidate) => candidate.path === path);
  const id = idOf(row?.doc.value as Ref);
  if (!row || !id) return null;
  const collection = row.doc.relationTo as RoutableCollection;
  const wanted = RECORDS[collection]?.base;
  const above = rows.find(
    (candidate) =>
      candidate.path === parent &&
      candidate.path !== path &&
      candidate.doc.relationTo === wanted,
  );
  const page: unknown = above?.doc.value;
  return {
    collection,
    id,
    shared: !row.tenant,
    base:
      isData(page) && page.title
        ? { title: String(page.title), href: parent }
        : null,
  };
}

async function lookUpDraft(
  { payload, scope }: Reading,
  path: string,
): Promise<Hit | null> {
  for (const collection of ROUTABLE_COLLECTIONS) {
    const tenantOwned = TENANT_COLLECTIONS.includes(collection);
    const clauses: Where[] = [{ path: { equals: path } }];
    if (tenantOwned) clauses.push(ownTenant(scope));
    const { docs } = await payload.find({
      collection: collection as CollectionSlug,
      where: { and: clauses },
      select: {},
      locale: scope.locale,
      draft: true,
      trash: false,
      depth: 0,
      limit: 1,
      pagination: false,
      overrideAccess: true,
    });
    const id = docs[0]?.id;
    if (id !== undefined) {
      return { collection, id: String(id), shared: !tenantOwned, base: null };
    }
  }
  return null;
}

async function localizedPaths(
  { payload }: Reading,
  { collection, id }: Hit,
): Promise<SiteRouteContext["alternates"]> {
  const { docs } = await payload.find({
    collection: collection as CollectionSlug,
    where: { id: { equals: id } },
    select: { path: true },
    locale: "all",
    draft: true,
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  });
  const path: unknown = (docs[0] as { path?: unknown } | undefined)?.path;
  if (!isData(path)) return {};
  return Object.fromEntries(
    SITE_LOCALES.flatMap((locale) => {
      const value = path[locale];
      return typeof value === "string" && value ? [[locale, value]] : [];
    }),
  );
}

async function readPopulated(
  { payload, scope, draft }: Reading,
  collection: string,
  where: Where[],
): Promise<Data | null> {
  const published: Where[] =
    draft || collection === "categories"
      ? []
      : [{ _status: { equals: "published" } }];
  const { docs } = await payload.find({
    collection: collection as CollectionSlug,
    where: { and: [...where, ...published] },
    locale: scope.locale,
    fallbackLocale: "en",
    draft,
    trash: false,
    depth: CARD_DEPTH,
    limit: 1,
    pagination: false,
    populate: SITE_ROUTE_POPULATE as unknown as PopulateType,
    overrideAccess: draft,
    context: { ...SITE_READ_CONTEXT },
  });
  return (docs[0] as unknown as Data | undefined) ?? null;
}

type Shaping = Reading & { links: Record<string, string> };

function viewerOf(shaping: Shaping, target: Data): Ref {
  const owner = target.tenant;
  return isData(owner) && owner.slug === shaping.scope.tenant
    ? (owner as { id: number })
    : undefined;
}

async function asPublished(
  { payload, draft }: Shaping,
  collection: string,
  target: Data,
): Promise<Data> {
  if (!draft || target._status !== "draft") return target;
  const { docs } = await payload.find({
    collection: "routes",
    where: {
      doc: { equals: { relationTo: collection, value: target.id } },
    } as Where,
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  });
  return docs.length ? { ...target, _status: "published" } : target;
}

async function hrefOf(
  shaping: Shaping,
  collection: string,
  target: Data,
  asCard: boolean,
): Promise<string | null> {
  const context = {
    locale: shaping.scope.locale,
    warn: (message: string) => shaping.payload.logger.warn(message),
  };
  if (asCard && collection !== "pages" && collection !== "shared-pages") {
    const card = await cardFor(
      collection as RecordCollection,
      target as RecordDoc,
      { ...context, viewerTenant: viewerOf(shaping, target) },
    );
    return card?.href ?? null;
  }
  return resolveLink(
    {
      type: "reference",
      reference: { relationTo: collection, value: target as { id: number } },
    },
    { ...context, tenant: viewerOf(shaping, target) },
  );
}

type Relation = Extract<Field, { type: "relationship" | "upload" }>;

async function shapeRelation(
  shaping: Shaping,
  field: Relation,
  value: unknown,
  level: number,
): Promise<unknown> {
  if (value === null || value === undefined) return value;
  const polymorphic = Array.isArray(field.relationTo);
  const pick = polymorphic
    ? (value as { relationTo: string; value: unknown })
    : null;
  const collection = pick ? pick.relationTo : (field.relationTo as string);
  const target = pick ? pick.value : value;
  const routable = (REFERENCE_COLLECTIONS as readonly string[]).includes(
    collection,
  );
  const populatable =
    level < Math.min(CARD_DEPTH, field.maxDepth ?? CARD_DEPTH);
  if (!isData(target)) {
    return routable && populatable ? null : value;
  }
  if (routable) {
    const href = await hrefOf(
      shaping,
      collection,
      await asPublished(shaping, collection, target),
      field.name !== LINK_FIELD,
    );
    if (!href) return null;
    shaping.links[siteLinkKey(collection, target.id as number)] = href;
  }
  const config =
    shaping.payload.collections[collection as CollectionSlug]?.config;
  const shaped = config
    ? await shapeFields(shaping, config.fields, target, level + 1)
    : target;
  return pick ? { ...pick, value: shaped } : shaped;
}

async function shapeRows(
  shaping: Shaping,
  rows: unknown[],
  fieldsOf: (row: Data) => Field[] | undefined,
  level: number,
): Promise<unknown[]> {
  const shaped = await Promise.all(
    rows.map(async (row) => {
      if (!isData(row)) return row;
      const fields = fieldsOf(row);
      if (!fields) return row;
      const next = await shapeFields(shaping, fields, row, level);
      const emptied = fields.some(
        (field) =>
          (field.type === "relationship" || field.type === "upload") &&
          field.required === true &&
          Boolean(row[field.name]) &&
          next[field.name] === null,
      );
      return emptied ? null : next;
    }),
  );
  return shaped.filter((row) => row !== null);
}

async function shapeFields(
  shaping: Shaping,
  fields: Field[],
  data: Data,
  level: number,
): Promise<Data> {
  let result: Data = { ...data };
  for (const field of fields) {
    if (field.type === "tabs") {
      for (const tab of field.tabs) {
        if ("name" in tab && tab.name) {
          const value = result[tab.name];
          if (isData(value)) {
            result[tab.name] = await shapeFields(
              shaping,
              tab.fields,
              value,
              level,
            );
          }
        } else {
          result = await shapeFields(shaping, tab.fields, result, level);
        }
      }
      continue;
    }
    if (!("name" in field) || !field.name) {
      if ("fields" in field) {
        result = await shapeFields(shaping, field.fields, result, level);
      }
      continue;
    }
    const value = result[field.name];
    if (value === null || value === undefined) continue;
    if (field.type === "relationship" || field.type === "upload") {
      if (Array.isArray(value)) {
        const items = await Promise.all(
          value.map((item) => shapeRelation(shaping, field, item, level)),
        );
        result[field.name] = items.filter((item) => item !== null);
      } else {
        result[field.name] = await shapeRelation(shaping, field, value, level);
      }
    } else if (field.type === "group" && isData(value)) {
      result[field.name] = await shapeFields(
        shaping,
        field.fields,
        value,
        level,
      );
    } else if (field.type === "array" && Array.isArray(value)) {
      result[field.name] = await shapeRows(
        shaping,
        value,
        () => field.fields,
        level,
      );
    } else if (field.type === "blocks" && Array.isArray(value)) {
      result[field.name] = await shapeRows(
        shaping,
        value,
        (row) =>
          field.blocks.find((block) => block.slug === row.blockType)?.fields,
        level,
      );
    }
  }
  return result;
}

function withTokens(
  value: unknown,
  record: TokenRecord,
  locale: string,
): unknown {
  if (typeof value === "string") return renderTokens(value, record, locale);
  if (Array.isArray(value)) {
    return value.map((entry) => withTokens(entry, record, locale));
  }
  if (!isData(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      withTokens(entry, record, locale),
    ]),
  );
}

function withoutCurrentPost(rows: unknown[], current: Ref): unknown[] {
  return rows.map((row) => {
    if (!isData(row) || row.blockType !== "postArticle") return row;
    const highlights = row.highlights;
    if (!isData(highlights) || !Array.isArray(highlights.items)) return row;
    const items = highlights.items as { id: number }[];
    const kept = highlightDocs(
      items.map((item) => item.id),
      current,
    );
    return {
      ...row,
      highlights: {
        ...highlights,
        items: kept.map((id) => items.find((item) => item.id === id)),
      },
    };
  });
}

async function siblingMenu(
  { payload, scope }: Reading,
  collection: RoutableCollection,
  doc: Data,
  path: string,
): Promise<SiteMenuItem[]> {
  if (collection !== "pages" && collection !== "shared-pages") return [];
  const parent = idOf(doc.parent as Ref);
  if (!parent) return [];
  const { docs } = await payload.find({
    collection,
    where: {
      and: [
        { parent: { equals: parent } },
        { _status: { equals: "published" } },
        ...(collection === "pages" ? [ownTenant(scope)] : []),
      ],
    },
    select: { title: true, path: true },
    sort: ["menuOrder", "id"],
    locale: scope.locale,
    fallbackLocale: "en",
    trash: false,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  return (docs as unknown as Data[]).flatMap((page) =>
    typeof page.path === "string" && page.path
      ? [
          {
            title: String(page.title ?? ""),
            path: page.path,
            current: page.path === path,
          },
        ]
      : [],
  );
}

async function sectionTabs(
  { payload, scope }: Reading,
  collection: RoutableCollection,
  doc: Data,
): Promise<SiteRouteContext["tabs"]> {
  if (collection !== "pages" && collection !== "shared-pages") return null;
  const parent = idOf(doc.parent as Ref);
  if (!parent) return null;
  const {
    docs: [found],
  } = await payload.find({
    collection,
    where: {
      and: [
        { id: { equals: parent } },
        { _status: { equals: "published" } },
        ...(collection === "pages" ? [ownTenant(scope)] : []),
      ],
    },
    select: { title: true, childTabs: true },
    locale: scope.locale,
    fallbackLocale: "en",
    trash: false,
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  });
  const section = found as unknown as Data | undefined;
  return section?.childTabs ? { label: String(section.title ?? "") } : null;
}

function showsAllTab(layout: unknown[]): boolean {
  return layout.some(
    (row) => isData(row) && row.blockType === "publicationHero",
  );
}

function namedField(
  payload: Payload,
  collection: string,
  name: string,
): Field[] {
  const find = (fields: Field[]): Field | undefined => {
    for (const field of fields) {
      if ("name" in field && field.name === name) return field;
      const children =
        field.type === "tabs"
          ? field.tabs.flatMap((tab) => tab.fields)
          : "fields" in field && !("name" in field && field.name)
            ? field.fields
            : [];
      const found = children.length ? find(children) : undefined;
      if (found) return found;
    }
    return undefined;
  };
  const found = find(
    payload.collections[collection as CollectionSlug].config.fields,
  );
  return found ? [found] : [];
}

function cardRequest(shaping: Shaping) {
  return {
    payload: shaping.payload,
    scope: shaping.scope,
    populate: SITE_ROUTE_POPULATE,
    shape: (listed: ListedCollection, target: unknown) =>
      shapeRelation(
        shaping,
        { type: "relationship", name: "items", relationTo: listed },
        target,
        0,
      ),
  };
}

export function publishedCards(payload: Payload, scope: SiteScope) {
  const shaping: Shaping = { payload, scope, draft: false, links: {} };
  return { request: cardRequest(shaping), links: shaping.links };
}

export async function readSiteRoute(
  payload: Payload,
  scope: SiteScope,
  path: string,
  { draft = false }: SiteRouteOptions = {},
): Promise<SiteRoute | null> {
  const reading: Reading = { payload, scope, draft };
  const hit =
    (await lookUpRoute(reading, path)) ??
    (draft ? await lookUpDraft(reading, path) : null);
  if (!hit) return null;
  const { collection } = hit;
  const record = RECORDS[collection];
  const doc = await readPopulated(reading, collection, [
    { id: { equals: hit.id } },
  ]);
  if (!doc) return null;

  let layoutOwner: Data = doc;
  let layoutCollection: string = collection;
  if (record) {
    layoutCollection = record.shared
      ? "shared-detail-templates"
      : "detail-templates";
    const template = await readPopulated(reading, layoutCollection, [
      { recordType: { equals: record.recordType } },
      ...(record.shared ? [] : [ownTenant(scope)]),
    ]);
    if (!template) {
      payload.logger.error(
        `No published ${record.recordType} template for ${scope.tenant}; ${collection}:${hit.id} at ${path} can't be shown.`,
      );
      return null;
    }
    layoutOwner = template;
  }

  const shaping: Shaping = { ...reading, links: {} };
  const config = payload.collections[collection as CollectionSlug].config;
  const redirects = !record && hasRedirect(doc as never);
  const own = Object.fromEntries(
    Object.entries(doc).filter(
      ([key]) => !(INTERNAL_KEYS as readonly string[]).includes(key),
    ),
  );
  const shaped = await shapeFields(shaping, config.fields, own, 0);
  const rows = redirects
    ? []
    : (
        await shapeFields(
          shaping,
          namedField(payload, layoutCollection, "layout"),
          { layout: layoutOwner.layout ?? [] },
          0,
        )
      ).layout;
  const shown =
    collection === "posts"
      ? withoutCurrentPost(rows as unknown[], doc.id as Ref)
      : (rows as unknown[]);
  const cards = {
    ...cardRequest(shaping),
    current: { collection, id: hit.id },
  };
  const filled = await withLists({
    ...cards,
    layout: record
      ? (withTokens(shown, doc, scope.locale) as unknown[])
      : shown,
  });
  const { layout, companies, currentCompanyId } = await withCompanies(
    payload,
    scope,
    filled,
  );
  const isPost = collection === "posts";
  const [publication, neighbours, siblings, tabs] = await Promise.all([
    isPost || showsAllTab(shown)
      ? readSitePublicationPage(payload, scope)
      : null,
    isPost ? neighbourPosts(cards, doc as NeighbourPost) : null,
    redirects ? [] : siblingMenu(reading, collection, doc, path),
    redirects ? null : sectionTabs(reading, collection, doc),
  ]);

  const breadcrumbs =
    record && record.recordType !== "category"
      ? heroCrumbs({
          recordType: record.recordType,
          locale: scope.locale,
          basePage: hit.base,
          publicationPage: publication,
          record: doc,
          currentLabel: String(doc.title ?? doc.name ?? ""),
        })
      : [];

  const alternates = draft ? await localizedPaths(reading, hit) : undefined;

  const owner = hit.shared ? null : scope.tenant;
  return {
    ...scope,
    path,
    kind: KINDS[collection],
    doc: shaped,
    layout,
    context: {
      recordType: record?.recordType ?? null,
      links: shaping.links,
      breadcrumbs,
      redirectTo: redirects
        ? await resolveRedirect(shaping, shaped.redirectTo as Data)
        : null,
      companies,
      currentCompanyId,
      publicationPage: publication
        ? { label: publication.title, href: publication.paths[scope.locale] }
        : null,
      neighbours,
      siblings,
      tabs,
      ...(alternates ? { alternates } : {}),
    },
    tags: [layoutTag(scope.tenant), routeTag(owner, scope.locale, path)],
  } as unknown as SiteRoute;
}

async function resolveRedirect(
  shaping: Shaping,
  link: Data,
): Promise<string | null> {
  const reference = link.reference as
    { relationTo: string; value: unknown } | null | undefined;
  if (link.type !== "reference") {
    return resolveLink(link as never);
  }
  if (!reference) return null;
  return (
    shaping.links[
      siteLinkKey(reference.relationTo, idOf(reference.value as Ref) ?? "")
    ] ?? null
  );
}

export async function readSiteRedirect(
  payload: Payload,
  scope: SiteScope,
  path: string,
): Promise<SiteRedirectLookup> {
  const { docs } = await payload.find({
    collection: REDIRECTS_SLUG as CollectionSlug,
    where: {
      and: [
        { locale: { equals: scope.locale } },
        { from: { equals: path } },
        { or: [{ tenant: { exists: false } }, ownTenant(scope)] },
      ],
    },
    locale: scope.locale,
    fallbackLocale: "en",
    depth: CARD_DEPTH,
    pagination: false,
    populate: SITE_ROUTE_POPULATE as unknown as PopulateType,
    overrideAccess: true,
    context: { ...SITE_READ_CONTEXT },
  });
  const rows = docs as unknown as { tenant?: unknown; to?: Data }[];
  const row = rows.find((candidate) => candidate.tenant) ?? rows[0];
  let to: string | null = null;
  if (row?.to) {
    const shaping: Shaping = { payload, scope, draft: false, links: {} };
    const shaped = await shapeFields(
      shaping,
      namedField(payload, REDIRECTS_SLUG, "to"),
      { to: row.to },
      0,
    );
    to = await resolveRedirect(shaping, shaped.to as Data);
  }
  return {
    ...scope,
    path,
    redirect: to ? { to, status: 301 } : null,
  };
}
