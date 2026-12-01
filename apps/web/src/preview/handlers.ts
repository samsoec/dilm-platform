import "server-only";

import {
  PREVIEW_PATH,
  signPreviewToken,
  verifyPreviewToken,
} from "@dilm/runtime-config/preview";
import { SHARED_PREVIEW_KINDS, TENANT_SLUGS } from "@dilm/shared-types";
import { draftMode } from "next/headers";

import { getRoute } from "@/content/client";
import { TENANT_HEADER } from "@/tenant/headers";

import { previewHref, previewStamp, previewTarget } from "./links";
import { siteOrigin } from "./origin";
import { previewSecret } from "./secret";

const PRIVATE_HEADERS = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
};

function redirectTo(location: string): Response {
  return new Response(null, {
    status: 307,
    headers: { ...PRIVATE_HEADERS, location },
  });
}

function refuse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: {
      ...PRIVATE_HEADERS,
      "content-type": "text/plain; charset=utf-8",
    },
  });
}

export async function enterPreview(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const target = previewTarget(query.get("path"));
  const check = verifyPreviewToken(
    query.get("token") ?? "",
    target?.path ?? "",
    await previewSecret(),
  );
  if (!target || !check.ok) {
    return refuse(
      401,
      "This preview link is not valid or has expired. Open the preview again from the CMS.",
    );
  }
  (await draftMode()).enable();
  return redirectTo(
    previewHref(target.path, previewStamp(), query.get("q") ?? undefined),
  );
}

export async function exitPreview(request: Request): Promise<Response> {
  const target = previewTarget(new URL(request.url).searchParams.get("path"));
  (await draftMode()).disable();
  return redirectTo(target ? encodeURI(target.path) : "/");
}

export async function switchPreviewSite(request: Request): Promise<Response> {
  if (!(await draftMode()).isEnabled) {
    return refuse(403, "Open the preview from the CMS first.");
  }
  const query = new URL(request.url).searchParams;
  const target = previewTarget(query.get("path"));
  const tenantOf = (value: string | null) =>
    TENANT_SLUGS.find((slug) => slug === value);
  const current = tenantOf(request.headers.get(TENANT_HEADER));
  const wanted = tenantOf(query.get("site"));
  if (!target || !current || !wanted) {
    return refuse(400, "That preview address is not valid.");
  }
  const secret = await previewSecret();
  const route = await getRoute(current, target.locale, target.sitePath, {
    draft: true,
  });
  if (!route || !SHARED_PREVIEW_KINDS.includes(route.kind)) {
    return refuse(404, "Only shared content can be previewed on another site.");
  }
  const entry = new URL(
    PREVIEW_PATH,
    siteOrigin(
      wanted,
      request.headers.get("host") ?? "",
      process.env.TENANT_HOST_ALIASES,
    ),
  );
  entry.searchParams.set("token", signPreviewToken(target.path, secret));
  entry.searchParams.set("path", target.path);
  const q = query.get("q");
  if (q) entry.searchParams.set("q", q);
  return redirectTo(entry.toString());
}
