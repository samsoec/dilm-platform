import type { TenantSlug } from "@dilm/shared-types";

export type BrandSurface = "default" | "invert";

export const MEMBERSHIP_IMAGE_FILE = "brand-membership.png";

export function brandMarkFile(
  company: TenantSlug,
  surface: BrandSurface,
): string {
  return `brand-mark-${surface}-${company}.png`;
}
