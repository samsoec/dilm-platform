import "server-only";

import { signPreviewToken } from "@dilm/runtime-config/preview";
import {
  SITE_IR_DOCUMENTS_ENDPOINT,
  SITE_LAYOUT_ENDPOINT,
  SITE_MESSAGES_ENDPOINT,
  SITE_POSTS_ENDPOINT,
  SITE_PREVIEW_HEADER,
  SITE_REDIRECT_ENDPOINT,
  SITE_ROUTE_ENDPOINT,
  SITE_SITEMAP_ENDPOINT,
  irDocumentsParams,
  layoutTag,
  listTag,
  parentSitePath,
  postListingParams,
  routeTag,
  siteEndpointPath,
  sitePreviewSubject,
  siteTag,
  sitemapTag,
  type IrDocumentType,
  type SiteEnvelope,
  type SiteIrDocuments,
  type SiteLayout,
  type SiteLayoutContent,
  type PostListingParamsInput,
  type SiteLocale,
  type SiteMessages,
  type SiteNotFound,
  type SitePostListing,
  type SiteRedirect,
  type SiteRedirectLookup,
  type SiteRoute,
  type SiteScope,
  type SiteSitemap,
  type SiteSitemapEntry,
  type SiteTenant,
  type TenantSlug,
} from "@dilm/shared-types";

import { previewSecret } from "@/preview/secret";

import { cachedRead } from "./cache";
import { ContentError } from "./errors";
import { selectTransport, type Transport } from "./transport";

export const CONTENT_TIMEOUT_MS = 20_000;
export const REDIRECT_REVALIDATE_SECONDS = 300;

export type ReadOptions = {
  draft?: boolean;
  cache?: boolean;
  transport?: Transport;
  timeoutMs?: number;
};

type Request = {
  params?: Record<string, string>;
  key?: string[];
  tags?: string[];
  headers?: Record<string, string>;
  revalidate?: number;
};

export function contentTags(endpoint: string, scope: SiteScope): string[] {
  return [layoutTag(scope.tenant), siteTag(scope, endpoint)];
}

function assertScope(scope: SiteScope): void {
  if (!scope?.tenant || !scope?.locale) {
    throw new ContentError("contract", "A read needs a tenant and a locale.");
  }
}

async function attempt(
  transport: Transport,
  path: string,
  timeoutMs: number,
  headers?: Record<string, string>,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await transport(path, {
      signal: controller.signal,
      ...(headers ? { headers } : {}),
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ContentError(
        "timeout",
        `No answer within ${timeoutMs} ms.`,
        error,
      );
    }
    throw new ContentError(
      "unavailable",
      "The CMS could not be reached.",
      error,
    );
  } finally {
    clearTimeout(timer);
  }
}

async function fetchEnvelope(
  transport: Transport,
  path: string,
  timeoutMs: number,
  headers?: Record<string, string>,
): Promise<unknown> {
  let response: Response;
  try {
    response = await attempt(transport, path, timeoutMs, headers);
    if (response.status >= 500) {
      throw new ContentError(
        "unavailable",
        `The CMS answered ${response.status}.`,
      );
    }
  } catch (error) {
    if (!(error instanceof ContentError) || error.kind !== "unavailable") {
      throw error;
    }
    response = await attempt(transport, path, timeoutMs, headers);
    if (response.status >= 500) {
      throw new ContentError(
        "unavailable",
        `The CMS answered ${response.status}.`,
      );
    }
  }
  if (response.status === 404) {
    throw new ContentError("not-found", "The CMS has no such content.");
  }
  if (!response.ok) {
    throw new ContentError("contract", `The CMS answered ${response.status}.`);
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    throw new ContentError(
      "contract",
      "The CMS did not answer with JSON.",
      error,
    );
  }
  if (typeof body !== "object" || body === null || !("data" in body)) {
    throw new ContentError("contract", "The CMS answer has no data envelope.");
  }
  return (body as SiteEnvelope<unknown>).data;
}

export async function readSite<T extends SiteScope>(
  endpoint: string,
  scope: SiteScope,
  options: ReadOptions = {},
  request: Request = {},
): Promise<T> {
  assertScope(scope);
  const path = siteEndpointPath(endpoint, scope, request.params);
  const draft = options.draft === true || options.cache === false;
  return cachedRead(
    {
      key: [
        "site",
        scope.tenant,
        scope.locale,
        endpoint,
        ...(request.key ?? []),
      ],
      tags: request.tags ?? contentTags(endpoint, scope),
      draft,
      revalidate: request.revalidate,
    },
    async () => {
      const data = await fetchEnvelope(
        options.transport ?? selectTransport(),
        path,
        options.timeoutMs ?? CONTENT_TIMEOUT_MS,
        request.headers,
      );
      const row = data as Partial<SiteScope> | null;
      if (row?.tenant !== scope.tenant || row?.locale !== scope.locale) {
        throw new ContentError(
          "contract",
          "The CMS answered for a different tenant or locale.",
        );
      }
      return data as T;
    },
  );
}

export function readTenant(
  scope: SiteScope,
  options?: ReadOptions,
): Promise<SiteTenant> {
  return readSite<SiteTenant>("tenant", scope, options);
}

export async function getLayout(
  tenant: TenantSlug,
  locale: SiteLocale,
  options?: ReadOptions,
): Promise<SiteLayoutContent> {
  const { header, footer, brand } = await readSite<SiteLayout>(
    SITE_LAYOUT_ENDPOINT,
    { tenant, locale },
    options,
  );
  return { header, footer, brand };
}

export async function getNotFoundMessage(
  tenant: TenantSlug,
  locale: SiteLocale,
  options?: ReadOptions,
): Promise<SiteNotFound | null> {
  const { notFound } = await readSite<SiteMessages>(
    SITE_MESSAGES_ENDPOINT,
    { tenant, locale },
    options,
  );
  return notFound;
}

export async function getSitemap(
  tenant: TenantSlug,
  locale: SiteLocale,
  options?: ReadOptions,
): Promise<SiteSitemapEntry[]> {
  const { entries } = await readSite<SiteSitemap>(
    SITE_SITEMAP_ENDPOINT,
    { tenant, locale },
    options,
    { tags: [layoutTag(tenant), sitemapTag(tenant)] },
  );
  return entries;
}

export type PostListingInput = SiteScope & PostListingParamsInput;

export function getPostListing(
  { tenant, locale, ...input }: PostListingInput,
  options: ReadOptions = {},
): Promise<SitePostListing> {
  const params = postListingParams(input);
  const requested = input.q !== undefined || input.page !== undefined;
  return readSite<SitePostListing>(
    SITE_POSTS_ENDPOINT,
    { tenant, locale },
    requested ? { ...options, cache: false } : options,
    {
      params,
      key: Object.entries(params).map((entry) => entry.join("=")),
      tags: [
        layoutTag(tenant),
        listTag(tenant, "posts"),
        listTag(tenant, "categories"),
      ],
    },
  );
}

export function getIrDocuments(
  {
    tenant,
    locale,
    types,
  }: SiteScope & { types?: readonly IrDocumentType[] | null },
  options?: ReadOptions,
): Promise<SiteIrDocuments> {
  const params = irDocumentsParams(types);
  return readSite<SiteIrDocuments>(
    SITE_IR_DOCUMENTS_ENDPOINT,
    { tenant, locale },
    options,
    { params, key: [`types=${params.types}`] },
  );
}

export type RouteReadOptions = ReadOptions & { previewSecret?: string };

export function routeReadTags(scope: SiteScope, path: string): string[] {
  const paths = [...new Set([path, parentSitePath(path)])];
  return [
    layoutTag(scope.tenant),
    ...paths.flatMap((candidate) =>
      [scope.tenant, null].map((owner) =>
        routeTag(owner, scope.locale, candidate),
      ),
    ),
  ];
}

export async function getRoute(
  tenant: TenantSlug,
  locale: SiteLocale,
  path: string,
  options: RouteReadOptions = {},
): Promise<SiteRoute | null> {
  const scope: SiteScope = { tenant, locale };
  const request: Request = {
    params: { path },
    key: [path],
    tags: routeReadTags(scope, path),
  };
  if (options.draft) {
    request.params = { path, draft: "1" };
    request.headers = {
      [SITE_PREVIEW_HEADER]: signPreviewToken(
        sitePreviewSubject(scope, path),
        options.previewSecret ?? (await previewSecret()),
      ),
    };
  }
  try {
    return await readSite<SiteRoute>(
      SITE_ROUTE_ENDPOINT,
      scope,
      options,
      request,
    );
  } catch (error) {
    if (error instanceof ContentError && error.kind === "not-found") {
      return null;
    }
    throw error;
  }
}

export async function findRedirect(
  tenant: TenantSlug,
  locale: SiteLocale,
  path: string,
  options?: ReadOptions,
): Promise<SiteRedirect | null> {
  const scope: SiteScope = { tenant, locale };
  try {
    const found = await readSite<SiteRedirectLookup>(
      SITE_REDIRECT_ENDPOINT,
      scope,
      options,
      {
        params: { path },
        key: [path],
        tags: routeReadTags(scope, path),
        revalidate: REDIRECT_REVALIDATE_SECONDS,
      },
    );
    return found.redirect ?? null;
  } catch (error) {
    if (error instanceof ContentError && error.kind === "not-found") {
      return null;
    }
    throw error;
  }
}
