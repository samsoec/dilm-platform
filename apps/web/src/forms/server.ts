import "server-only";

import { parseAliases, resolveTenant } from "../tenant/resolveTenant";

export function tenant(host: string | null) {
  return resolveTenant(host, parseAliases(process.env.TENANT_HOST_ALIASES));
}

export function logError(message: string, detail: { error: string }) {
  console.error(message, detail);
}
