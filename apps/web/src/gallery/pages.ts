import type { TenantSlug } from "@dilm/shared-types";

export type GalleryPage = { tenant: TenantSlug; path: string };

export const galleryPages: Record<string, GalleryPage> = {};
