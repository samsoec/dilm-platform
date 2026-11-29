import type { TenantSlug } from "@dilm/shared-types";

export const QUERY_PARAMS = ["q", "page"] as const;

function trimmed(pathname: string): string {
  return pathname === "/" ? "" : pathname.replace(/\/+$/, "");
}

export function internalPath(tenant: TenantSlug, pathname: string): string {
  return `/${tenant}${trimmed(pathname)}`;
}

export function queryPath(tenant: TenantSlug, pathname: string): string {
  return `/query${internalPath(tenant, pathname)}`;
}

export function legacyPath(tenant: TenantSlug, pathname: string): string {
  return `/legacy${internalPath(tenant, pathname)}`;
}
