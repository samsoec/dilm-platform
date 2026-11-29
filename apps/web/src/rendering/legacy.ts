import "server-only";

import { TENANT_SLUGS } from "@dilm/shared-types";

import { findRedirect } from "@/content/client";
import { DEFAULT_LOCALE } from "@/tenant/locales";

import { siteHref, sitePath } from "./hrefs";

function plainNotFound(): Response {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-robots-tag": "noindex",
    },
  });
}

export async function handleLegacy({
  tenant,
  segments,
}: {
  tenant: string;
  segments?: string[];
}): Promise<Response> {
  const slug = TENANT_SLUGS.find((candidate) => candidate === tenant);
  const path = sitePath(segments);
  if (slug === undefined || path === null) return plainNotFound();
  const redirect = await findRedirect(slug, DEFAULT_LOCALE, path);
  if (!redirect) return plainNotFound();
  return new Response(null, {
    status: 301,
    headers: { location: siteHref(DEFAULT_LOCALE, redirect.to) },
  });
}
