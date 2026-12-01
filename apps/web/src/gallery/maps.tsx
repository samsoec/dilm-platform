import { AseanAustraliaMap } from "@/components/map/AseanAustraliaMap";
import { LocationMarker } from "@/components/map/LocationMarker";
import {
  LocationPopup,
  type PopupCompany,
  type PopupPointer,
} from "@/components/map/LocationPopup";

import type { GalleryEntry } from "./registry";

const PRODUCTS = ["Sulfuric Acid", "Aluminum Sulfate"];

const COMPANIES: PopupCompany[] = [
  {
    name: "Indo Acid",
    line: "Industrial Chemicals",
    action: { label: "Contact Us", href: "/contact-us" },
    products: [...PRODUCTS, "Potash Alum"],
  },
  {
    name: "Dunia Kimia Utama",
    line: "Industrial Solutions",
    action: { label: "Contact Us", href: "/contact-us" },
    products: [...PRODUCTS, "Sodium Silicate"],
  },
];

const pointers: PopupPointer[] = ["up", "down", "left", "right"];

export const mapEntries: GalleryEntry[] = [
  {
    id: "components/map/asean-australia/default",
    frame: "full",
    render: () => (
      <div className="w-full overflow-x-auto">
        <div className="w-[3342px] bg-surface-brand">
          <AseanAustraliaMap />
        </div>
      </div>
    ),
  },
  ...[false, true].map((active, index): GalleryEntry => ({
    id: `components/map/location-marker/variant-${index + 1}`,
    frame: "fit",
    render: () => <LocationMarker label="DKI Jakarta" active={active} />,
  })),
  {
    id: "components/map/location-marker/with-popup",
    frame: "fit",
    render: () => (
      <div className="flex w-[30rem] flex-col items-start gap-xxxlarge">
        <LocationMarker label="DKI Jakarta" active controls="gallery-popup" />
        <LocationPopup
          id="gallery-popup"
          region="Jawa"
          title="DKI Jakarta (HQ)"
          companies={COMPANIES}
          pointer="up"
          locale="en"
        />
      </div>
    ),
  },
  ...pointers.map((pointer): GalleryEntry => ({
    id: `components/map/location-popup/${pointer}`,
    frame: "fit",
    render: () => (
      <div className="w-[30rem]">
        <LocationPopup
          region="Jawa"
          title="DKI Jakarta (HQ)"
          companies={COMPANIES}
          pointer={pointer}
          locale="en"
        />
      </div>
    ),
  })),
];
