import type {
  IrContactBlock,
  IrDocumentsBlock,
  SiteRoute,
} from "@dilm/shared-types";

import { IrContact } from "@/components/sections/IrContact";
import { IrDocumentList } from "@/components/sections/IrDocumentList";
import { TabbedFrame } from "@/components/TabbedFrame";
import { routes } from "@/content/fixtures/duniakimia.en";

import { PUBLICATION_PHOTO_FILES } from "./cardImages";
import type { GalleryEntry } from "./registry";

const route = routes.find(
  (candidate) => candidate.path === "/investor-relations/investor-information",
) as unknown as SiteRoute | undefined;
const block = route?.layout.find(
  (candidate) => candidate.blockType === "irDocuments",
) as IrDocumentsBlock | undefined;
if (!route?.context.siblings || !block) {
  throw new Error("no irDocuments on the Investor Information fixture");
}

const tabs = route.context.siblings.map((item) =>
  item.title === "Dividend" ? { ...item, title: "Dividen" } : item,
);

const CARDS = [
  [
    "Quarterly Financial Results Announcement",
    "GreenTech reports a 12% increase in revenue driven by sustainable product lines in Q1 2026.",
    "Apr 22, 2026",
  ],
  [
    "New ESG Reporting Standards Adopted",
    "The company commits to enhanced environmental, social, and governance disclosures to improve transparency.",
    "May 10, 2026",
  ],
  [
    "Strategic Partnership with Renewable Energy Provider",
    "GreenTech partners with SolarWave to power all facilities with 100% renewable energy by 2027.",
    "Jun 18, 2026",
  ],
  [
    "Launch of Investor Sustainability Dashboard",
    "Introduction of a real-time dashboard to provide investors with insights on sustainability metrics and progress.",
    "Jul 30, 2026",
  ],
  [
    "Annual Shareholders Meeting Highlights",
    "Discussion centered on sustainable growth strategies and increased shareholder engagement in ESG initiatives.",
    "Sep 12, 2026",
  ],
  [
    "Bond Issuance for Green Projects",
    "GreenTech issues $100M green bonds to accelerate renewable energy investments and reduce carbon footprint.",
    "Oct 5, 2026",
  ],
  [
    "Disclosure of Carbon Emission Reduction Targets",
    "Company sets ambitious goals to cut greenhouse gas emissions by 40% before 2030, aligned with global accords.",
    "Nov 20, 2026",
  ],
  [
    "Release of Annual Impact Report",
    "Comprehensive report detailing social, environmental, and economic impacts to inform investor decision-making.",
    "Dec 15, 2026",
  ],
  [
    "Update on Corporate Governance Enhancements",
    "Implementation of new policies to strengthen board diversity, ethical practices, and risk management.",
    "Jan 25, 2027",
  ],
  [
    "Announcement of New Community Investment Fund",
    "Launch of a fund aimed at supporting local communities through sustainable development projects.",
    "Feb 14, 2027",
  ],
] as const;

const items = CARDS.map(([title, description, date], index) => {
  const filename =
    PUBLICATION_PHOTO_FILES[`publication-card-${index + 1}.jpg`]!;
  return {
    href: `/ir-documents/disclosure-${index + 1}.pdf`,
    photo: {
      id: index + 1,
      mimeType: "image/jpeg",
      alt: "",
      filename,
      url: null,
      width: 760,
      height: 507,
    },
    category: "Investor",
    title,
    description,
    date,
  };
});

const contactRoute = routes.find(
  (candidate) => candidate.path === "/investor-relations/contact",
) as unknown as SiteRoute | undefined;
const contact = contactRoute?.layout.find(
  (candidate) => candidate.blockType === "irContact",
) as IrContactBlock | undefined;
if (!contactRoute?.context.siblings || !contact) {
  throw new Error("no irContact on the Investor Relations fixture");
}
const contactTabs = contactRoute.context.siblings;

const designAddress = contact.address.replace(
  /(Semambu,|Ilir,|30862,) /g,
  "$1\n",
);

export const investorEntries: GalleryEntry[] = [
  {
    id: "investor/investor-information/investor-content",
    frame: "full",
    render: () => (
      <div className="max-layout:[&_[data-cards]>a:nth-child(n+8)]:hidden">
        <TabbedFrame locale="en" label={route.context.tabs?.label} items={tabs}>
          <IrDocumentList
            locale="en"
            heading={block.heading}
            items={items}
            page={1}
            pageCount={10}
            hrefForPage={(page) =>
              `/investor-relations/investor-information?page=${page}`
            }
          />
        </TabbedFrame>
      </div>
    ),
  },
  {
    id: "investor/investor-relations/investor-content",
    frame: "full",
    render: () => (
      <TabbedFrame
        locale="en"
        label={contactRoute.context.tabs?.label}
        items={contactTabs}
      >
        <IrContact locale="en" block={{ ...contact, address: designAddress }} />
      </TabbedFrame>
    ),
  },
];
