import type { TenantSlug } from "@dilm/shared-types";

export type GalleryPage = { tenant: TenantSlug; path: string };

export const galleryPages: Record<string, GalleryPage> = {
  "investor/investor-information": {
    tenant: "duniakimia",
    path: "/en/investor-relations/investor-information",
  },
  "about-us-journey/journey": {
    tenant: "duniakimia",
    path: "/en/about-us/our-journey",
  },
  "about-us-management/management": {
    tenant: "duniakimia",
    path: "/en/about-us/management-system",
  },
};
