import type {
  SiteFooter as SiteFooterContent,
  SiteHeader as SiteHeaderContent,
  SiteLink,
  SiteMedia,
  SiteNavItem,
} from "@dilm/shared-types";

import { layout as duniakimia } from "@/content/fixtures/duniakimia.en";
import { ChatCta } from "@/components/shell/ChatCta";
import { SiteFooter } from "@/components/shell/SiteFooter";
import {
  NavSubmenu,
  SiteHeader,
  type HeaderVariant,
} from "@/components/shell/SiteHeader";

import { brandFor } from "./brand";
import { MEMBERSHIP_IMAGE_FILE } from "./brandImages";
import type { GalleryEntry } from "./registry";

const link = (label: string, href = "/"): SiteLink => ({
  label,
  href,
  newTab: false,
});

const plain = (label: string): SiteNavItem => ({
  type: "link",
  link: link(label),
});

const PRODUCTS = [link("Our Products"), link("Our Solutions")];
const ABOUT = [
  link("Overview"),
  link("Our Journey"),
  link("Awards & Certifications"),
  link("Management System"),
];

const header: SiteHeaderContent = {
  navItems: [
    { type: "dropdown", label: "Product & Solutions", links: PRODUCTS },
    { type: "dropdown", label: "About Us", links: ABOUT },
    plain("Investor"),
    plain("Sustainability"),
    plain("Publication"),
    plain("Career"),
    plain("#BetteringYourWorld"),
  ],
  showSearch: true,
  searchHref: "/search",
  showLanguageSwitcher: true,
  cta: { ...link("Contact Us", "/contact-us"), style: "primary" },
};

const brand = {
  ...duniakimia.brand,
  ...brandFor("duniakimia"),
  socialLinks: [
    { platform: "linkedin", url: "https://example.com/linkedin" },
    { platform: "instagram", url: "https://example.com/instagram" },
    { platform: "facebook", url: "https://example.com/facebook" },
    { platform: "youtube", url: "https://example.com/youtube" },
  ] as typeof duniakimia.brand.socialLinks,
};

const membership: SiteMedia = {
  id: 0,
  filename: MEMBERSHIP_IMAGE_FILE,
  alt: "Membership",
};

const footer: SiteFooterContent = {
  ctaBand: {
    ...(duniakimia.footer.ctaBand as unknown as SiteFooterContent["ctaBand"]),
    buttons: [
      {
        ...link("Explore Our Products", "/products-and-solutions/products"),
        style: "light",
      },
      { ...link("About Us", "/about-us/overview"), style: "text" },
    ],
  },
  linkColumns: [
    {
      title: "Company",
      links: [
        "Our Products",
        "Our Solutions",
        "About Us",
        "Our Journey",
        "Awards & Certifications",
        "Management System",
        "Contact Us",
        "Career",
      ].map((label) => link(label)),
    },
    {
      title: "Sustainability",
      links: ["Publication", "Sustainability", "#BetteringYourWorld"].map(
        (label) => link(label),
      ),
    },
    {
      title: "Others",
      links: ["Terms & Conditions", "Privacy Policy"].map((label) =>
        link(label),
      ),
    },
  ],
  brand: {
    description:
      "PT Dunia Kimia Utama is an Indonesian chemical manufacturer established in 1978, providing essential chemicals such as sulfuric acid, sodium silicate, and aluminium sulfate to support diverse industrial needs.",
  },
  contact: { show: true },
  partOf: { label: "Member of", logo: membership, link: null },
  copyright: "Copyright © {year} {legalName}. All Right Reserved",
};

export const GalleryHeader = ({ variant }: { variant: HeaderVariant }) => (
  <SiteHeader
    tenant="duniakimia"
    locale="en"
    path="/"
    header={header}
    brand={brand}
    variant={variant}
  />
);

const headerEntry = (variant: HeaderVariant): GalleryEntry => ({
  id: `shell/navbar/${variant}`,
  frame: "full",
  render: () => (
    <div
      className={`relative h-[3.5rem] layout:h-[6.5rem] ${variant === "transparent" ? "bg-[#1e1e1e]" : ""}`}
    >
      <SiteHeader
        tenant="duniakimia"
        locale="en"
        path="/"
        header={header}
        brand={brand}
        variant={variant}
      />
    </div>
  ),
});

const submenuEntry = (id: string, links: SiteLink[]): GalleryEntry => ({
  id: `shell/submenu/${id}`,
  frame: "fit",
  render: () => <NavSubmenu locale="en" links={links} />,
});

export const shellEntries: GalleryEntry[] = [
  headerEntry("white"),
  headerEntry("transparent"),
  submenuEntry("products-solutions", PRODUCTS),
  submenuEntry("about-us", ABOUT),
  {
    id: "shell/footer/with-cta",
    frame: "full",
    render: () => (
      <SiteFooter
        tenant="duniakimia"
        locale="en"
        footer={footer}
        brand={brand}
      />
    ),
  },
  {
    id: "shell/footer/compact",
    frame: "full",
    render: () => (
      <SiteFooter
        tenant="duniakimia"
        locale="en"
        footer={footer}
        brand={brand}
        withBand={false}
      />
    ),
  },
  {
    id: "shell/chat-cta",
    frame: "fit",
    render: () => <ChatCta locale="en" href="https://wa.me/6281233334444" />,
  },
];
