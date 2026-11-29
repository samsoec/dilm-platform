import type { Payload } from "payload";

import { verifyPreviewToken } from "@dilm/runtime-config/preview";
import {
  SITE_PREVIEW_HEADER,
  isSitePath,
  sitePreviewSubject,
} from "@dilm/shared-types";

import { parseSiteScope, siteError, siteOk } from "./siteApi";
import { readSiteRedirect, readSiteRoute } from "./siteRoute";

export async function handleSiteRoute(
  request: Request,
  connect: () => Promise<Payload>,
  secret: string | undefined = process.env.PREVIEW_SECRET,
): Promise<Response> {
  const url = new URL(request.url);
  const scope = parseSiteScope(url);
  if (scope instanceof Response) return scope;
  const path = url.searchParams.get("path");
  if (!isSitePath(path)) {
    return siteError("bad-request", "path is required and must start with /.");
  }
  const draft = url.searchParams.has("draft");
  if (
    draft &&
    !verifyPreviewToken(
      request.headers.get(SITE_PREVIEW_HEADER) ?? "",
      sitePreviewSubject(scope, path),
      secret ?? "",
    ).ok
  ) {
    return siteError(
      "bad-request",
      "A draft read needs a valid preview token.",
    );
  }
  try {
    const found = await readSiteRoute(await connect(), scope, path, { draft });
    if (!found) return siteError("not-found", "Nothing lives at this path.");
    const response = siteOk(found);
    if (draft) response.headers.set("cache-control", "no-store");
    return response;
  } catch (error) {
    console.error("The site route read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}

export async function handleSiteRedirect(
  request: Request,
  connect: () => Promise<Payload>,
): Promise<Response> {
  const url = new URL(request.url);
  const scope = parseSiteScope(url);
  if (scope instanceof Response) return scope;
  const path = url.searchParams.get("path");
  if (!isSitePath(path)) {
    return siteError("bad-request", "path is required and must start with /.");
  }
  try {
    return siteOk(await readSiteRedirect(await connect(), scope, path));
  } catch (error) {
    console.error("The site redirect read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}
