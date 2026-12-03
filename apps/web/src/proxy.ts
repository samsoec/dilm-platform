import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { REVALIDATE_PATH } from "@dilm/runtime-config";
import { PREVIEW_PATH } from "@dilm/runtime-config/preview";
import { PREVIEW_PARAM, PUBLIC_FORM_PATH_PREFIX } from "@dilm/shared-types";

import { fixtureModeEnabled } from "./content/fixtureMode";
import { galleryEnabled, galleryRoute, isGalleryPath } from "./gallery/enabled";
import { MEDIA_PREFIX } from "./images/mediaImage";
import { withSecurityHeaders } from "./security/headers";
import { DEFAULT_LOCALE, isLocale } from "./tenant/locales";
import { LOCALE_HEADER, TENANT_HEADER } from "./tenant/headers";
import {
  QUERY_PARAMS,
  internalPath,
  legacyPath,
  queryPath,
} from "./tenant/rewrite";
import { parseAliases, resolveTenant } from "./tenant/resolveTenant";

let cachedRaw: string | undefined;
let cachedAliases = parseAliases(undefined);

function aliasesFromEnv() {
  const raw = process.env.TENANT_HOST_ALIASES;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedAliases = parseAliases(raw);
  }
  return cachedAliases;
}

function notFound() {
  return withSecurityHeaders(
    new NextResponse("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    }),
  );
}

const DRAFT_COOKIE = "__prerender_bypass";

function privateInPreview(request: NextRequest, response: NextResponse) {
  if (
    request.cookies.has(DRAFT_COOKIE) ||
    request.nextUrl.searchParams.has(PREVIEW_PARAM)
  ) {
    response.headers.set("cache-control", "private, no-store");
    response.headers.set("x-robots-tag", "noindex, nofollow");
  }
  return response;
}

export function proxy(request: NextRequest) {
  const aliases = aliasesFromEnv();
  const tenant = resolveTenant(request.headers.get("host"), aliases);
  if (tenant === null) {
    return notFound();
  }
  const pathname = request.nextUrl.pathname;
  const url = request.nextUrl.clone();
  if (
    pathname === REVALIDATE_PATH ||
    pathname === PREVIEW_PATH ||
    pathname.startsWith(`${PREVIEW_PATH}/`) ||
    pathname.startsWith(PUBLIC_FORM_PATH_PREFIX)
  ) {
    const apiHeaders = new Headers(request.headers);
    apiHeaders.set(TENANT_HEADER, tenant);
    return NextResponse.next({ request: { headers: apiHeaders } });
  }
  if (isGalleryPath(pathname) && galleryEnabled(process.env)) {
    url.pathname = galleryRoute(pathname);
    return withSecurityHeaders(NextResponse.rewrite(url));
  }
  if (pathname === "/") {
    url.pathname = `/${DEFAULT_LOCALE}`;
    return withSecurityHeaders(NextResponse.redirect(url, 307));
  }
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    url.pathname = internalPath(tenant, pathname);
    const fileHeaders = new Headers(request.headers);
    fileHeaders.set(TENANT_HEADER, tenant);
    return NextResponse.rewrite(url, { request: { headers: fileHeaders } });
  }
  const segment = pathname.split("/")[1] ?? "";
  if (segment === MEDIA_PREFIX && fixtureModeEnabled(process.env)) {
    return withSecurityHeaders(NextResponse.next());
  }
  const headers = new Headers(request.headers);
  headers.set(TENANT_HEADER, tenant);
  if (!isLocale(segment)) {
    if (segment === "api" || !["GET", "HEAD"].includes(request.method)) {
      return notFound();
    }
    url.pathname = legacyPath(tenant, pathname);
    headers.set(LOCALE_HEADER, DEFAULT_LOCALE);
    return privateInPreview(
      request,
      withSecurityHeaders(NextResponse.rewrite(url, { request: { headers } })),
    );
  }
  const searching = QUERY_PARAMS.some((name) => url.searchParams.has(name));
  url.pathname = (searching ? queryPath : internalPath)(tenant, pathname);
  headers.set(LOCALE_HEADER, segment);
  return privateInPreview(
    request,
    NextResponse.rewrite(url, { request: { headers } }),
  );
}

export const config = {
  matcher: ["/((?!_next/|maps/|favicon.ico).*)"],
};
