import type { Payload, PopulateType, SelectType, Where } from "payload";

import {
  DEFAULT_JOB_LIMIT,
  MAX_JOB_ITEMS,
  MAX_POST_ITEMS,
  type PostListingSource,
  type SiteScope,
} from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import { automaticList, type ListedCollection } from "./automaticLists";
import { DEFAULT_POST_LIMIT } from "./blocks/postShowcase";
import { idOf, type Ref } from "./fields/link";
import { listedWhere } from "./jobs";
import { allQuery, clampLimit, type RecordQuery } from "./recordCards";
import { neighbourQueries, type NeighbourPost } from "./templateRender";

type Doc = Record<string, unknown> & { id: number | string };

type Row = Record<string, unknown>;

export type ListRequest = {
  payload: Payload;
  scope: SiteScope;
  layout: unknown[];
  current: { collection: string; id: Ref };
  populate: Record<string, object>;
  shape: (collection: ListedCollection, doc: Doc) => Promise<unknown>;
};

const published: Where = { _status: { equals: "published" } };

async function read(
  { payload, scope }: ListRequest,
  collection: ListedCollection,
  query: {
    where: Where[];
    select: object;
    sort: string | string[];
    depth: number;
    limit?: number;
    populate?: object;
  },
): Promise<Doc[]> {
  const { docs } = await payload.find({
    collection,
    where: { and: query.where },
    select: query.select as SelectType,
    sort: query.sort,
    depth: query.depth,
    ...(query.limit ? { limit: query.limit } : {}),
    ...(query.populate
      ? { populate: query.populate as unknown as PopulateType }
      : {}),
    pagination: false,
    locale: scope.locale,
    fallbackLocale: "en",
    draft: false,
    trash: false,
    overrideAccess: false,
    context: { ...SITE_READ_CONTEXT },
  });
  return docs as unknown as Doc[];
}

function readCards(
  request: ListRequest,
  collection: ListedCollection,
  where: Where[],
  sort: string | string[],
  limit?: number,
): Promise<Doc[]> {
  return read(request, collection, {
    where,
    sort,
    limit,
    select: request.populate[collection]!,
    populate: request.populate,
    depth: 1,
  });
}

function ownTenant(scope: SiteScope): Where {
  return { "tenant.slug": { equals: scope.tenant } };
}

function isCurrent(
  { current }: ListRequest,
  collection: ListedCollection,
  doc: Doc,
): boolean {
  return (
    current.collection === collection && String(doc.id) === idOf(current.id)
  );
}

async function shaped(
  request: ListRequest,
  collection: ListedCollection,
  docs: Doc[],
  limit = Infinity,
): Promise<unknown[]> {
  const cards: unknown[] = [];
  for (const doc of docs) {
    if (cards.length >= limit) break;
    const card = await request.shape(collection, doc);
    if (card) cards.push(card);
  }
  return cards;
}

async function latestPosts(
  request: ListRequest,
  blocks: Row[],
): Promise<Map<Row, Doc[]>> {
  if (blocks.length === 0) return new Map();
  const where = [published, ownTenant(request.scope)];
  const index = await read(request, "posts", {
    where,
    select: { path: true, primaryCategory: true },
    sort: ["-publishedAt", "-id"],
    depth: 0,
  });
  const usable = index.filter(
    (post) => post.path && !isCurrent(request, "posts", post),
  );
  const picks = blocks.map((block) => {
    const wanted = new Set(
      ((block.categories as Ref[] | null | undefined) ?? []).flatMap(
        (category) => idOf(category) ?? [],
      ),
    );
    const matching = wanted.size
      ? usable.filter((post) =>
          wanted.has(idOf(post.primaryCategory as Ref) ?? ""),
        )
      : usable;
    const limit = clampLimit(
      (block.limit as number | null) ?? DEFAULT_POST_LIMIT,
      MAX_POST_ITEMS,
    );
    return [block, matching.slice(0, limit).map((post) => post.id)] as const;
  });
  const ids = [...new Set(picks.flatMap(([, picked]) => picked))];
  const docs = ids.length
    ? await readCards(
        request,
        "posts",
        [...where, { id: { in: ids } }],
        "-publishedAt",
      )
    : [];
  return new Map(
    picks.map(([block, picked]) => [
      block,
      picked.flatMap((id) => docs.find((doc) => doc.id === id) ?? []),
    ]),
  );
}

export type PostSelection = {
  source: PostListingSource;
  categories: number[];
  q: string;
  page: number;
  pageSize: number;
  featured: number | null;
};

type CardsRequest = Omit<ListRequest, "layout" | "current">;

export async function listPosts(
  request: CardsRequest,
  { source, categories, q, page, pageSize, featured }: PostSelection,
) {
  const full = {
    ...request,
    layout: [],
    current: { collection: "posts", id: undefined },
  };
  const where = [published, ownTenant(request.scope)];
  if (source !== "all") {
    where.push({ primaryCategory: { in: categories } });
  }
  const index =
    source !== "all" && categories.length === 0
      ? []
      : await read(full, "posts", {
          where,
          select: { path: true, title: true, excerpt: true },
          sort: ["-publishedAt", "-id"],
          depth: 0,
        });
  const lower = (value: string) =>
    value.replace(/\s+/g, " ").toLocaleLowerCase(request.scope.locale);
  const needle = lower(q);
  const matching = index.filter(
    (post) =>
      post.path &&
      (!needle ||
        [post.title, post.excerpt].some((text) =>
          lower(String(text ?? "")).includes(needle),
        )),
  );
  const lead = q
    ? undefined
    : (matching.find((post) => post.id === featured) ?? matching[0]);
  const listed = lead ? matching.filter((post) => post !== lead) : matching;
  const pageCount = Math.max(1, Math.ceil(listed.length / pageSize));
  const current = Math.min(page, pageCount);
  const shown = listed.slice((current - 1) * pageSize, current * pageSize);
  const first = current === 1 ? lead : undefined;
  const wanted = [...(first ? [first] : []), ...shown].map((post) => post.id);
  const docs = wanted.length
    ? await readCards(
        full,
        "posts",
        [...where, { id: { in: wanted } }],
        "-publishedAt",
      )
    : [];
  const cardsOf = (posts: Doc[]) =>
    shaped(
      full,
      "posts",
      posts.flatMap((post) => docs.find((doc) => doc.id === post.id) ?? []),
    );
  const [lede, items] = await Promise.all([
    cardsOf(first ? [first] : []),
    cardsOf(shown),
  ]);
  return {
    featured: lede[0] ?? null,
    items,
    total: matching.length,
    page: current,
    pageCount,
  };
}

export async function neighbourPosts(
  request: Omit<ListRequest, "layout">,
  post: NeighbourPost,
): Promise<{ previous: unknown; next: unknown }> {
  const queries = neighbourQueries(post);
  if (!queries) return { previous: null, next: null };
  const full = { ...request, layout: [] };
  const nearest = async ({ where, sort, limit }: RecordQuery) => {
    const docs = await readCards(full, "posts", [where], sort, limit);
    const others = docs.filter((doc) => !isCurrent(full, "posts", doc));
    return (await shaped(full, "posts", others, 1))[0] ?? null;
  };
  const [previous, next] = await Promise.all([
    nearest(queries.previous),
    nearest(queries.next),
  ]);
  return { previous, next };
}

export async function withLists(request: ListRequest): Promise<unknown[]> {
  const { layout, scope } = request;
  const blocksOf = (collection: ListedCollection) =>
    layout.filter((row) => automaticList(row) === collection) as Row[];
  const everyRecord = async (collection: "products" | "solutions") => {
    if (blocksOf(collection).length === 0) return [];
    const { sort, limit } = allQuery(collection);
    return readCards(request, collection, [published], sort, limit);
  };
  const openJobs = async () =>
    blocksOf("jobs").length === 0
      ? []
      : readCards(
          request,
          "jobs",
          [listedWhere(), ownTenant(scope)],
          ["-postedDate", "-id"],
        );
  const [products, solutions, jobs, posts] = await Promise.all([
    everyRecord("products"),
    everyRecord("solutions"),
    openJobs(),
    latestPosts(request, blocksOf("posts")),
  ]);
  const records = { products, solutions };

  return Promise.all(
    layout.map(async (entry) => {
      const collection = automaticList(entry);
      if (!collection) return entry;
      const row = entry as Row;
      if (collection === "posts") {
        const cards = await shaped(request, collection, posts.get(row) ?? []);
        return {
          ...row,
          items: (cards as Doc[]).map((value) => ({
            id: String(value.id),
            doc: { relationTo: collection, value },
          })),
        };
      }
      if (collection !== "jobs") {
        return {
          ...row,
          items: await shaped(request, collection, records[collection]),
        };
      }
      const listing = row.blockType === "jobListing";
      return {
        ...row,
        items: await shaped(
          request,
          collection,
          listing
            ? jobs
            : jobs.filter((job) => !isCurrent(request, collection, job)),
          listing
            ? Infinity
            : clampLimit(
                (row.limit as number | null) ?? DEFAULT_JOB_LIMIT,
                MAX_JOB_ITEMS,
              ),
        ),
      };
    }),
  );
}
