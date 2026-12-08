import type { TenantSlug } from "@dilm/shared-types";

export type GalleryPage = { tenant: TenantSlug; path: string };

export const galleryPages: Record<string, GalleryPage> = {
  "investor/investor-information": {
    tenant: "duniakimia",
    path: "/en/investor-relations/investor-information",
  },
  "investor/financial-highlights": {
    tenant: "duniakimia",
    path: "/en/investor-relations/financial-highlights",
  },
  "investor/dividend": {
    tenant: "duniakimia",
    path: "/en/investor-relations/dividend",
  },
  "investor/bonds": {
    tenant: "duniakimia",
    path: "/en/investor-relations/bonds",
  },
  "investor/stocks": {
    tenant: "duniakimia",
    path: "/en/investor-relations/stocks",
  },
  "investor/shareholders": {
    tenant: "duniakimia",
    path: "/en/investor-relations/shareholders",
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
