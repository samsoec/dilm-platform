import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getRuntimeConfig } from "@dilm/runtime-config";
import {
  SITE_IR_DOCUMENTS_ENDPOINT,
  SITE_LOCALES,
  SITE_POSTS_ENDPOINT,
  SITE_ROUTE_ENDPOINT,
  irDocumentsParams,
  postListingParams,
  siteEndpointPath,
  TENANT_SLUGS,
  type IrDocumentsBlock,
  type PostListingBlock,
  type SiteRoute,
  type SiteScope,
} from "@dilm/shared-types";
import { getPayload } from "payload";

import config from "../payload.config";
import { siteOk } from "../siteApi";
import { readSiteLayout } from "../siteLayout";
import { readSiteMessages } from "../siteNotFound";
import { handleSiteIrDocuments } from "../siteIrDocuments";
import { handleSitePosts } from "../sitePosts";
import { handleSiteRoute } from "../siteRouteRequest";
import { PUBLIC_BUCKET_PREFIXES, publicBucketStorage } from "../storage";
import {
  fixtureModule,
  mediaFilenames,
  normaliseFixture,
} from "./fixtureNormalise";
import { POSTS } from "./recordContent";

const PAGE_PATHS = [
  "/publication",
  "/career",
  "/contact-us",
  "/about-us/management-system",
  "/terms-and-conditions",
  "/investor-relations",
  "/investor-relations/investor-information",
  "/investor-relations/financial-highlights",
  "/investor-relations/dividend",
  "/investor-relations/bonds",
  "/investor-relations/stocks",
  "/investor-relations/shareholders",
  "/investor-relations/reports",
  "/investor-relations/contact",
  "/about-us/our-journey",
];

const LISTING_STATES = [{}, { page: 2 }, { q: "DILM" }, { q: "zzz" }];

const web = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../web",
);
const fixtureDir = path.join(web, "src/content/fixtures");
const mediaDir = path.join(web, "public/media");

const payload = await getPayload({ config });

async function answer(response: Response, request: string): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`${request} answered ${response.status}`);
  }
  return ((await response.json()) as { data: unknown }).data;
}

async function recordPath(
  collection: "posts" | "jobs",
  scope: SiteScope,
  slug: string,
): Promise<string> {
  const {
    docs: [found],
  } = await payload.find({
    collection,
    where: {
      and: [
        { slug: { equals: slug } },
        { "tenant.slug": { equals: scope.tenant } },
      ],
    },
    locale: scope.locale,
    limit: 1,
    depth: 0,
  });
  if (!found?.path) {
    throw new Error(
      `no path for ${collection} ${slug} of ${scope.tenant} in ${scope.locale}: ${JSON.stringify(found && { id: found.id, slug: found.slug, path: found.path, status: found._status })}`,
    );
  }
  return found.path;
}

const detailPost = POSTS.find((post) => post.role === "detail")!;

async function listingAnswers(scope: SiteScope, routes: SiteRoute[]) {
  const blocks = routes
    .flatMap((route) => route.layout)
    .filter((block) => block.blockType === "postListing") as PostListingBlock[];
  const listings: { request: string; answer: unknown }[] = [];
  for (const block of blocks) {
    const featured =
      typeof block.featured === "object" ? block.featured?.id : block.featured;
    for (const state of LISTING_STATES) {
      const request = siteEndpointPath(
        SITE_POSTS_ENDPOINT,
        scope,
        postListingParams({
          source: block.source,
          pageSize: block.pageSize,
          featured,
          ...state,
        }),
      );
      const response = await handleSitePosts(
        new Request(new URL(request, "http://cms.invalid")),
        async () => payload,
      );
      listings.push({ request, answer: await answer(response, request) });
    }
  }
  return listings;
}

async function documentAnswers(scope: SiteScope, routes: SiteRoute[]) {
  const blocks = routes
    .flatMap((route) => route.layout)
    .filter((block) => block.blockType === "irDocuments") as IrDocumentsBlock[];
  const requests = new Set(
    blocks
      .filter((block) => block.layout === "list")
      .map((block) =>
        siteEndpointPath(
          SITE_IR_DOCUMENTS_ENDPOINT,
          scope,
          irDocumentsParams(block.documentTypes),
        ),
      ),
  );
  const documents: { request: string; answer: unknown }[] = [];
  for (const request of requests) {
    const response = await handleSiteIrDocuments(
      new Request(new URL(request, "http://cms.invalid")),
      async () => payload,
    );
    documents.push({ request, answer: await answer(response, request) });
  }
  return documents;
}

const exported = new Map<
  string,
  {
    layout: unknown;
    routes: unknown[];
    listings: unknown[];
    documents: unknown[];
    messages: unknown;
  }
>();
for (const tenant of TENANT_SLUGS) {
  for (const locale of SITE_LOCALES) {
    const scope: SiteScope = { tenant, locale };
    const layout = await answer(
      siteOk(await readSiteLayout(payload, scope)),
      `layout of ${tenant} in ${locale}`,
    );
    const paths = [
      ...PAGE_PATHS,
      await recordPath("posts", scope, detailPost.slug),
      await recordPath("jobs", scope, "process-engineer"),
    ];
    const routes: unknown[] = [];
    for (const pagePath of paths) {
      const request = siteEndpointPath(SITE_ROUTE_ENDPOINT, scope, {
        path: pagePath,
      });
      const response = await handleSiteRoute(
        new Request(new URL(request, "http://cms.invalid")),
        async () => payload,
      );
      routes.push(await answer(response, request));
    }
    const listings = await listingAnswers(scope, routes as SiteRoute[]);
    exported.set(`${tenant}.${locale}`, {
      layout: normaliseFixture(layout),
      routes: routes.map((route) => normaliseFixture(route)),
      listings: listings.map((listing) => normaliseFixture(listing)),
      documents: (await documentAnswers(scope, routes as SiteRoute[])).map(
        (entry) => normaliseFixture(entry),
      ),
      messages: normaliseFixture(
        await answer(
          siteOk(await readSiteMessages(payload, scope)),
          `site messages of ${tenant} in ${locale}`,
        ),
      ),
    });
  }
}

await mkdir(fixtureDir, { recursive: true });
for (const [name, fixtures] of exported) {
  await writeFile(
    path.join(fixtureDir, `${name}.ts`),
    fixtureModule(
      fixtures.layout,
      fixtures.routes,
      fixtures.listings,
      fixtures.documents,
      fixtures.messages,
    ),
  );
}

const { storage } = await getRuntimeConfig();
const bucket = publicBucketStorage(storage);
const s3 = new S3Client(bucket.config!);
const filenames = mediaFilenames([...exported.values()]);
await rm(mediaDir, { recursive: true, force: true });
await mkdir(mediaDir, { recursive: true });
for (const filename of filenames) {
  const object = await s3.send(
    new GetObjectCommand({
      Bucket: bucket.bucket,
      Key: `${PUBLIC_BUCKET_PREFIXES.media}/${filename}`,
    }),
  );
  await writeFile(
    path.join(mediaDir, path.basename(filename)),
    await object.Body!.transformToByteArray(),
  );
}

payload.logger.info(
  `${exported.size} fixture files, ${filenames.length} images`,
);
await payload.destroy();
process.exit(0);
