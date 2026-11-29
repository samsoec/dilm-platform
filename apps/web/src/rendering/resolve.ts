import "server-only";

import type { SiteLocale, SiteRoute, TenantSlug } from "@dilm/shared-types";

import { findRedirect, getRoute } from "@/content/client";

import { siteHref, sitePath } from "./hrefs";

export type Resolution =
  | { type: "content"; route: SiteRoute }
  | { type: "redirect"; to: string }
  | { type: "not-found" };

function isHiddenContainer(route: SiteRoute): boolean {
  if (route.kind !== "page" && route.kind !== "shared-page") return false;
  return (
    route.layout.length === 0 && route.doc.redirectTo?.type === "reference"
  );
}

export async function resolveContent(
  tenant: TenantSlug,
  locale: SiteLocale,
  segments: readonly string[] | undefined,
  { draft = false }: { draft?: boolean } = {},
): Promise<Resolution> {
  const path = sitePath(segments);
  if (path === null) return { type: "not-found" };
  const requested = siteHref(locale, path);
  const moved = (href: string): Resolution => {
    const to = siteHref(locale, href);
    return to === requested ? { type: "not-found" } : { type: "redirect", to };
  };
  const route = await getRoute(tenant, locale, path, { draft });
  if (route) {
    if (route.context.redirectTo) return moved(route.context.redirectTo);
    if (!isHiddenContainer(route)) return { type: "content", route };
  }
  const redirect = await findRedirect(tenant, locale, path);
  return redirect ? moved(redirect.to) : { type: "not-found" };
}
