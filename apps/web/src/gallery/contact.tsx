import type {
  ContactInquiryBlock,
  LocationMapBlock,
  SiteCompany,
} from "@dilm/shared-types";

import { ContactInquiry } from "@/components/sections/ContactInquiry";
import type { ContactInquiryFormProps } from "@/components/sections/ContactInquiryForm";
import { routes } from "@/content/fixtures/duniakimia.en";

import { ContactLocation } from "@/components/sections/ContactLocation";
import { LOCATION_MAP_FILE } from "./cardImages";
import type { GalleryEntry } from "./registry";

const route = routes.find((candidate) => candidate.path === "/contact-us");

const block = (route?.layout as { blockType: string }[] | undefined)?.find(
  (candidate) => candidate.blockType === "contactInquiry",
) as unknown as ContactInquiryBlock;

const company = (
  route?.context as unknown as {
    companies: Record<string, SiteCompany>;
    currentCompanyId: number;
  }
).companies["2"];

const FIGMA_PHONE = "(+62) 711-311-772";

const FIGMA_ADDRESS =
  "JL. Raya Palembang-Indralaya KM 24, Desa Pulau Semambu,\nKecamatan Indralaya Utara, Kabupaten Ogan Ilir,\nProvinsi Sumatera Selatan, 30862,\nIndonesia";

const FILLED = {
  fullName: "Sari Wijaya",
  company: "PT Contoh Abadi",
  workEmail: "sari@contoh.co.id",
  phone: "+62 812 3456 7890",
  message: "We need a quotation for sulfuric acid.",
  consent: true,
};

const STATES: [string, NonNullable<ContactInquiryFormProps["initial"]>][] = [
  [
    "invalid",
    {
      status: "invalid",
      values: { ...FILLED, workEmail: "sari@", consent: false },
      problems: { workEmail: "invalidEmail", consent: "consentRequired" },
    },
  ],
  ["submitting", { status: "submitting", values: FILLED }],
  ["success", { status: "success" }],
  ["error", { status: "error", values: FILLED }],
];

function Section({
  initial,
}: {
  initial?: ContactInquiryFormProps["initial"];
}) {
  return (
    <ContactInquiry
      block={block}
      company={{
        ...company,
        brand: { ...company.brand, address: FIGMA_ADDRESS },
        contact: { ...company.contact, phone: FIGMA_PHONE },
      }}
      locale="en"
      formOverride={{ initial }}
    />
  );
}

export const contactEntries: GalleryEntry[] = [
  {
    id: "contact-us/contact-us/contact-details-inquiry",
    frame: "full",
    render: () => <Section />,
  },
  ...STATES.map(([state, initial]): GalleryEntry => ({
    id: `contact-us/contact-us/contact-details-inquiry/${state}`,
    frame: "full",
    render: () => <Section initial={initial} />,
  })),
];

const locationBlock = (
  route?.layout as { blockType: string }[] | undefined
)?.find(
  (candidate) => candidate.blockType === "locationMap",
) as unknown as LocationMapBlock;

export const contactLocationEntries: GalleryEntry[] = [
  {
    id: "contact-us/contact-us/contact-location",
    frame: "full",
    render: () => (
      <ContactLocation
        block={locationBlock}
        company={{
          ...company,
          profile: {
            ...company.profile,
            googleMapsUrl: "https://maps.google.com/?q=dunia+kimia+utama",
          },
        }}
        locale="en"
        image={{
          filename: LOCATION_MAP_FILE,
          alt: "",
          width: 1280,
          height: 1280,
        }}
      />
    ),
  },
];
