import type { SiteMedia, TenantSlug } from "@dilm/shared-types";

import { Flag, type FlagCountry } from "@/components/brand/Flag";
import { Logo, LogoText, type LogoVariant } from "@/components/brand/Logo";
import {
  MembershipImage,
  type MembershipImageVariant,
} from "@/components/brand/MembershipImage";

import { brandMarkFile, MEMBERSHIP_IMAGE_FILE } from "./brandImages";
import type { GalleryEntry } from "./registry";

const companies: Record<string, TenantSlug> = {
  "indo-acid": "indoacid",
  "dunia-kimia": "duniakimia",
  "liku-telaga": "likutelaga",
};
const variants: LogoVariant[] = ["default", "invert"];
const countries: FlagCountry[] = ["english", "indonesia"];
const memberships: MembershipImageVariant[] = ["default", "variant2"];

function media(filename: string, alt: string): SiteMedia {
  return { id: 0, filename, alt };
}

export function brandFor(company: TenantSlug) {
  const mark = (surface: LogoVariant) =>
    media(brandMarkFile(company, surface), company);
  return { logoOnLight: mark("default"), logoOnDark: mark("invert") };
}

const logos = { logo: Logo, "logo-text": LogoText };

export const brandEntries: GalleryEntry[] = [
  ...Object.entries(logos).flatMap(([name, Component]) =>
    variants.flatMap((variant) =>
      Object.entries(companies).map(([slug, company]): GalleryEntry => ({
        id: `components/${name}/${variant}-${slug}`,
        frame: "fit",
        render: () => (
          <Component
            company={company}
            brand={brandFor(company)}
            variant={variant}
          />
        ),
      })),
    ),
  ),
  ...countries.map((country): GalleryEntry => ({
    id: `components/flag/${country}`,
    frame: "fit",
    render: () => <Flag country={country} />,
  })),
  ...memberships.map((variant): GalleryEntry => ({
    id: `components/membership-image/${variant}`,
    frame: "fit",
    render: () => (
      <MembershipImage
        media={media(MEMBERSHIP_IMAGE_FILE, "Lautan Luas")}
        variant={variant}
      />
    ),
  })),
];
