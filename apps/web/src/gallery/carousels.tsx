import type { ReactNode } from "react";

import { Carousel, type CarouselProps } from "@/components/Carousel";
import {
  IndustryApplicationCard,
  ProductListingCard,
} from "@/components/cards/CatalogCards";
import { IndustrySectorCard } from "@/components/cards/IndustryCards";
import {
  CertificationSlideCard,
  ImpactStoryCard,
  NewsSummaryCard,
} from "@/components/cards/ContentCards";
import {
  ProductsSolutionsTabs,
  type CatalogPanel,
} from "@/components/ProductsSolutionsTabs";

import type { GalleryEntry } from "./registry";

function entry(id: string, width: string, body: ReactNode): GalleryEntry {
  return {
    id,
    frame: "fit",
    render: () => <div className={`max-w-full ${width}`}>{body}</div>,
  };
}

const LABELS = {
  previousLabel: "Previous",
  nextLabel: "Next",
} as const;

function carousel(
  label: string,
  itemClassName: string,
  items: ReactNode[],
  extra: Pick<CarouselProps, "startAt" | "controlsGap"> = {},
) {
  return (
    <Carousel
      label={label}
      itemClassName={itemClassName}
      {...LABELS}
      {...extra}
    >
      {items}
    </Carousel>
  );
}

const SECTORS = [
  "Chemical",
  "Bleaching Earth",
  "FMCG",
  "Battery",
  "Feed",
  "Textile",
];

const sectorCards = Array.from({ length: 30 }, (_, index) => (
  <IndustrySectorCard
    key={index}
    photo={null}
    title={SECTORS[index % SECTORS.length]!}
    href="/solutions/chemical"
    locale="en"
  />
));

const PRODUCTS = [
  {
    title: "Sulfur Trioxide",
    description: "A reactive sulfur oxide used in sulfuric acid production.",
    formula: "SO3",
  },
  {
    title: "Sulfur",
    description: "An essential raw material used in chemical processes.",
    formula: "S8",
  },
  {
    title: "Sulfuric Acid",
    description: "A fundamental acid used in chemical processing.",
    formula: "H2SO4",
  },
  {
    title: "Oleum",
    description: "Sulfuric acid with dissolved sulfur trioxide.",
    formula: "H2SO4·xSO3",
  },
];

const relatedCards = PRODUCTS.map((product) => (
  <ProductListingCard
    key={product.title}
    textOnly
    photo={null}
    overline="Sulfur & Sulfuric Chemicals"
    {...product}
    variants="9 Variants"
    href="/products/sulfuric-acid"
    locale="en"
  />
));

const STORIES = [
  "Supporting Early Childhood Education in Cilegon Communities",
  "Planting Mangroves Along the Banten Coastline",
  "Clean Water Programmes for Neighbouring Villages",
  "Scholarships for Vocational Engineering Students",
];

const impactCards = STORIES.map((title) => (
  <ImpactStoryCard
    key={title}
    photo={null}
    category="Community · Dunia Kimia"
    title={title}
    description="Discover how community engagement programmes are building lasting local partnerships."
    href="/impact/stories"
    locale="en"
  />
));

const NEWS = [
  "Expanding Production Capacity for Industrial Demand",
  "Strengthening Commitment to Sustainable Practices",
  "Achieving International Certification",
  "Expanding Production Capacity Across Java",
  "Strategic Partnership to Drive Innovation",
];

const newsCards = NEWS.map((title, index) => (
  <NewsSummaryCard
    key={index}
    photo={null}
    category="Company"
    title={title}
    description="The company announces its facility expansion."
    date="Mar 12, 2026"
    href="/news/shipping"
    locale="en"
  />
));

const CERTIFICATES = [
  ["ISO 45001", "Occupational Health & Safety Management System"],
  ["ISO 9001", "Quality Management System"],
  ["ISO 14001", "Environmental Management System"],
  ["ISO 22000", "Food Safety Management System"],
  ["SNI", "Indonesian National Standard Mark"],
  ["Halal", "Halal Assurance System Certificate"],
  ["K3", "Occupational Safety and Health Certificate"],
] as const;

const certificationEntries = CERTIFICATES.map(([category, title], index) =>
  entry(
    `components/carousel/certifications/variant-${index + 1}`,
    "w-[35rem]",
    <CertificationSlideCard
      photo={null}
      category={category}
      title={title}
      description="Facilitates systematic management of workplace health and safety."
      href="/about-us/certifications"
      locale="en"
    />,
  ),
);

const productPanelCards = [
  ["Aluminium Chemicals", "Aluminium Hydroxide", "Al(OH)3"],
  ["Aluminium Chemicals", "Aluminium Sulfate", "Al2(SO4)3"],
  ["Sulfur & Sulfuric Chemicals", "Sulfuric Acid", "H2SO4"],
  ["Silicate & Mineral Products", "Sodium Silicate", "Na2O·nSiO2"],
  ["Sulfur & Sulfuric Chemicals", "Oleum", "H2SO4·xSO3"],
].map(([overline, title, formula]) => (
  <ProductListingCard
    key={title}
    photo={null}
    overline={overline!}
    title={title!}
    description="A versatile silicate compound used across manufacturing and industrial applications."
    formula={formula!}
    variants="9 Variants"
    href="/products/sulfuric-acid"
    locale="en"
  />
));

const solutionPanelCards = [
  "Fertilizer & Agriculture",
  "Water Treatment",
  "Food & Beverage",
  "Battery",
  "Textile",
].map((title) => (
  <IndustryApplicationCard
    key={title}
    photo={null}
    overline="Sulfuric Chemical"
    title={title}
    description="Supporting chemical applications in agriculture."
    chips={["Sulfuric Acid (H2SO4)", "Phosphoric Acid"]}
    href="/solutions/fertilizer-agriculture"
    locale="en"
  />
));

const PRODUCTS_PANEL: CatalogPanel = {
  label: "Our Products",
  cards: productPanelCards,
  exploreText:
    "Explore how our expertise, products, and capabilities come together.",
  exploreLabel: "Explore Our Products",
  exploreHref: "/our-product",
};

const SOLUTIONS_PANEL: CatalogPanel = {
  label: "Our Solutions",
  cards: solutionPanelCards,
  exploreText:
    "Discover how our solutions support your industry and production needs.",
  exploreLabel: "Explore Our Solutions",
  exploreHref: "/our-solutions",
};

function tabs(defaultSelected: "products" | "solutions") {
  return (
    <ProductsSolutionsTabs
      idBase={`products-solutions-${defaultSelected}`}
      label="Products and solutions"
      locale="en"
      products={PRODUCTS_PANEL}
      solutions={SOLUTIONS_PANEL}
      defaultSelected={defaultSelected}
    />
  );
}

export const carouselEntries: GalleryEntry[] = [
  entry(
    "components/carousel/industry-sectors/default",
    "w-[75rem]",
    carousel("Industry sectors", "w-[11.4375rem]", sectorCards),
  ),
  ...certificationEntries,
  entry(
    "components/carousel/related-products/default",
    "w-[38.75rem]",
    carousel("Related products", "w-[18.75rem]", relatedCards, {
      controlsGap: "tight",
    }),
  ),
  entry(
    "components/carousel/related-products/variant2",
    "w-[38.75rem]",
    carousel("Related products", "w-[18.75rem]", relatedCards, {
      controlsGap: "tight",
      startAt: "end",
    }),
  ),
  entry(
    "components/carousel/impact-stories/list-vertical",
    "w-[75rem]",
    carousel("Impact stories", "w-[36.875rem]", impactCards),
  ),
  entry(
    "components/carousel/impact-stories/variant2",
    "w-[75rem]",
    carousel("Impact stories", "w-[36.875rem]", impactCards, {
      startAt: "end",
    }),
  ),
  entry(
    "components/carousel/news-list/variant-1",
    "w-[75rem]",
    carousel("News", "w-[20rem]", newsCards),
  ),
  entry(
    "components/carousel/news-list/variant-2",
    "w-[75rem]",
    carousel("News", "w-[20rem]", newsCards, { startAt: "end" }),
  ),
  entry(
    "components/tabs/products-solutions/our-products",
    "w-[75rem]",
    tabs("products"),
  ),
  entry(
    "components/tabs/products-solutions/our-solutions",
    "w-[75rem]",
    tabs("solutions"),
  ),
];
