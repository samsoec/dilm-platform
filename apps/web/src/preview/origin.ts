import { TENANT_DOMAINS, type TenantSlug } from "@dilm/shared-types";

import { parseAliases } from "@/tenant/resolveTenant";

const LOCAL = /\.localhost(:\d+)?$/i;

export function siteOrigin(
  tenant: TenantSlug,
  currentHost: string,
  aliases: string | undefined,
): string {
  const local = LOCAL.exec(currentHost);
  if (local) return `http://${tenant}.localhost${local[1] ?? ""}`;
  const known = parseAliases(aliases);
  if (known.has(currentHost.toLowerCase())) {
    for (const [host, slug] of known) {
      if (slug === tenant) return `https://${host}`;
    }
  }
  return `https://${TENANT_DOMAINS[tenant]}`;
}
