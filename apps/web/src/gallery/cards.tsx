import type { SiteMedia } from "@dilm/shared-types";
import type { ReactNode } from "react";

import { CapabilityCard } from "@/components/cards/CapabilityCard";
import { CompanyProfileCard } from "@/components/cards/CompanyProfileCard";
import { ManagementProfileCard } from "@/components/cards/ManagementProfileCard";
import { MapLocationCard } from "@/components/cards/MapLocationCard";
import { NumberedCard } from "@/components/cards/NumberedCard";
import { HelmetIcon } from "@/components/icons";

import { COMPANY_LOGO_FILE, MANAGEMENT_PHOTO_FILE } from "./cardImages";
import type { GalleryEntry } from "./registry";

const SUSTAINABILITY =
  "Responsible industrial practices designed for a circular future — minimizing chemical footprint, advancing closed-loop water treatment, and reducing greenhouse emissions across production lines.";

function media(filename: string, alt: string): SiteMedia {
  return { id: 0, filename, alt };
}

function entry(id: string, width: string, card: ReactNode): GalleryEntry {
  return {
    id,
    frame: "fit",
    render: () => <div className={`max-w-full ${width}`}>{card}</div>,
  };
}

export const cardEntries: GalleryEntry[] = [
  entry(
    "components/card/company-profile/default",
    "w-[24.125rem]",
    <CompanyProfileCard
      logo={media(COMPANY_LOGO_FILE, "Dunia Kimia Utama")}
      name="Dunia Kimia Utama"
      areas={["Java", "Sumatra", "Kalimantan"]}
      action={{ label: "Contact with Dunia Kimia Utama", href: "/contact-us" }}
      locale="en"
    >
      Supplies ultra-high purity Battery Grade and specialty formulations
      (DILMasul 102, 103, 106) with customized dilution, IBC packaging, and
      dedicated technical application engineering support.
    </CompanyProfileCard>,
  ),
  entry(
    "components/card/management-profile/default",
    "w-[14rem]",
    <ManagementProfileCard
      photo={media(MANAGEMENT_PHOTO_FILE, "Robert Startton")}
      name="Robert Startton"
      position="President Director"
    />,
  ),
  entry(
    "components/card/numbered/default",
    "w-[18.75rem]",
    <NumberedCard
      number={1}
      overline="Understand"
      title="Environment & Stewardship"
    >
      {SUSTAINABILITY}
    </NumberedCard>,
  ),
  entry(
    "components/card/capability/default",
    "w-[18.75rem]",
    <CapabilityCard
      icon={<HelmetIcon size={32} />}
      title="Environment & Stewardship"
    >
      {SUSTAINABILITY}
    </CapabilityCard>,
  ),
  entry(
    "components/card/process-step/default",
    "w-[18.75rem]",
    <NumberedCard
      number={1}
      overline="Understand"
      title="Analyzing Requirements"
    >
      We start by analyzing your plant application, process conditions, assay
      thresholds, and operational throughput targets.
    </NumberedCard>,
  ),
  entry(
    "components/map-location-card/default",
    "w-[30rem]",
    <MapLocationCard
      name="Dunia Kimia Utama"
      address="JL. Raya Palembang-Indralaya KM 24, Desa Pulau Semambu, Kecamatan Indralaya Utara, Kabupaten Ogan Ilir, Provinsi Sumatera Selatan, 30862, ndonesia"
      action={{
        label: "Open Google Map",
        href: "https://maps.google.com/",
      }}
      locale="en"
    />,
  ),
];
