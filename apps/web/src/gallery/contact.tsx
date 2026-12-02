import type {
  ContactInquiryBlock,
  EntityContactsBlock,
  LocationMapBlock,
  SiteCompany,
} from "@dilm/shared-types";

import { ContactInquiry } from "@/components/sections/ContactInquiry";
import type { ContactInquiryFormProps } from "@/components/sections/ContactInquiryForm";
import { routes } from "@/content/fixtures/duniakimia.en";

import { ContactLocation } from "@/components/sections/ContactLocation";
import { ContactEntities } from "@/components/sections/ContactEntities";
import { LOCATION_MAP_FILE, OTHER_CONTACT_LOGO_FILES } from "./cardImages";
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

const entitiesBlock = (
  route?.layout as { blockType: string }[] | undefined
)?.find(
  (candidate) => candidate.blockType === "entityContacts",
) as unknown as EntityContactsBlock;

const companies = (
  route?.context as unknown as { companies: Record<string, SiteCompany> }
).companies;

const FIGMA_OTHERS: Record<
  number,
  { logo: string; phone: string; email: string; areas: string[]; visit: string }
> = {
  1: {
    logo: OTHER_CONTACT_LOGO_FILES[1],
    phone: "021-4602203",
    email: "product-area.iai@dilmgroup.com",
    areas: ["Banten", "DKI Jakarta", "West Java", "Middle Java"],
    visit: "Visit Indonesian Acid Industry",
  },
  3: {
    logo: OTHER_CONTACT_LOGO_FILES[3],
    phone: "(+62) 313-951-670 / (+62) 313-951-669",
    email: "product-area.ltg@dilmgroup.com",
    areas: ["East Java"],
    visit: "Visit Liku Telaga",
  },
};

const FIGMA_TITLE = {
  root: {
    type: "root",
    format: "",
    indent: 0,
    version: 1,
    direction: "ltr",
    children: [
      {
        type: "paragraph",
        version: 1,
        children: [
          { type: "text", version: 1, format: 0, text: "Connect With Our " },
          { type: "text", version: 1, format: 2, text: "Other Businesses" },
        ],
      },
    ],
  },
} as unknown as NonNullable<EntityContactsBlock["heading"]["title"]>;

export const contactEntitiesEntries: GalleryEntry[] = [
  {
    id: "contact-us/contact-us/other-contact",
    frame: "full",
    render: () => (
      <ContactEntities
        block={{
          ...entitiesBlock,
          heading: { ...entitiesBlock.heading, title: FIGMA_TITLE },
        }}
        companies={[1, 3].map((id) => {
          const base = companies[String(id)];
          const figma = FIGMA_OTHERS[id];
          return {
            ...base,
            brand: {
              ...base.brand,
              logoOnLight: {
                id: 0,
                filename: figma.logo,
                alt: base.name,
              },
            },
            contact: {
              ...base.contact,
              phone: figma.phone,
              email: figma.email,
            },
          };
        })}
        locale="en"
        extras={Object.fromEntries(
          Object.entries(FIGMA_OTHERS).map(([id, figma]) => [
            id,
            { areas: figma.areas, visitLabel: figma.visit },
          ]),
        )}
      />
    ),
  },
];
