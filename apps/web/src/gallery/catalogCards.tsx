import type { ReactNode } from "react";

import {
  IndustryApplicationCard,
  ProductListingCard,
  SolutionIndustryCard,
} from "@/components/cards/CatalogCards";
import {
  IndustrySectorCard,
  ReportDownloadCard,
} from "@/components/cards/IndustryCards";
import {
  ProductFeatureCard,
  ProductHighlightCard,
} from "@/components/cards/ProductImageCard";

import type { GalleryEntry } from "./registry";

function entry(id: string, width: string, card: ReactNode): GalleryEntry {
  return {
    id,
    frame: "fit",
    render: () => <div className={`max-w-full ${width}`}>{card}</div>,
  };
}

const PRODUCT = {
  photo: null,
  name: "Sulfuric Acid",
  actionLabel: "View Product Details",
  href: "/products/sulfuric-acid",
  locale: "en",
} as const;

const FEATURE_STATS = [
  { label: "Formula", value: "H₂SO₄" },
  { label: "CAS Number", value: "7664-93-9" },
  { label: "Variants", value: "9 Variants" },
];

const HIGHLIGHT_STATS = FEATURE_STATS.slice(0, 2);

const APPLICATION = {
  photo: null,
  overline: "Sulfuric Chemical",
  title: "Fertilizer & Agriculture",
  description:
    "Supporting chemical applications across fertilizer and agricultural production.",
  chips: ["Sulfuric Acid (H₂SO₄)", "Phosphoric Acid"],
  href: "/solutions/fertilizer-agriculture",
  locale: "en",
} as const;

const SOLUTION = {
  photo: null,
  overline: "Water & Wastewater",
  title: "Water Treatment",
  description:
    "Supporting water treatment processes to help improve water quality.",
  chips: ["Aluminium Sulfate"],
  href: "/solutions/water-treatment",
  locale: "en",
} as const;

function listing(lifted = false) {
  return (
    <ProductListingCard
      lifted={lifted}
      photo={null}
      overline="Sulfuric Chemical"
      title="Sulfuric Acid"
      description="Concentrations 98% technical grade for fertilizer and industrial use."
      formula="H₂SO₄"
      variants="9 Variants"
      href="/products/sulfuric-acid"
      locale="en"
    />
  );
}

export const catalogCardEntries: GalleryEntry[] = [
  entry(
    "components/card/product-feature/default",
    "w-[35rem]",
    <ProductFeatureCard
      {...PRODUCT}
      eyebrow="Product Name"
      stats={FEATURE_STATS}
    />,
  ),
  entry(
    "components/card/product-feature/hover",
    "w-[35rem]",
    <ProductFeatureCard
      {...PRODUCT}
      eyebrow="Product Name"
      stats={FEATURE_STATS}
      lifted
    />,
  ),
  entry(
    "components/card/product-highlight/default",
    "w-[35rem]",
    <ProductHighlightCard {...PRODUCT} stats={HIGHLIGHT_STATS} />,
  ),
  entry(
    "components/card/product-highlight/hover",
    "w-[35rem]",
    <ProductHighlightCard {...PRODUCT} stats={HIGHLIGHT_STATS} lifted />,
  ),
  entry(
    "components/card/industry-application/variant-1",
    "w-[24.125rem]",
    <IndustryApplicationCard {...APPLICATION} />,
  ),
  entry(
    "components/card/industry-application/variant-2",
    "w-[24.125rem]",
    <IndustryApplicationCard {...APPLICATION} lifted />,
  ),
  {
    id: "components/card/product-listing/variant-1",
    frame: "fit",
    render: () => <div className="w-[20rem] max-w-full">{listing()}</div>,
  },
  {
    id: "components/card/product-listing/hover",
    frame: "fit",
    render: () => <div className="w-[20rem] max-w-full">{listing(true)}</div>,
  },
  entry(
    "components/card/report-download/default",
    "w-[24.125rem]",
    <ReportDownloadCard
      photo={null}
      title="Indonesian Acids Industry"
      actionLabel="Download Report"
      href="/reports/indonesian-acids-industry"
      locale="en"
    />,
  ),
  entry(
    "components/card/report-download/hover",
    "w-[24.125rem]",
    <ReportDownloadCard
      photo={null}
      title="Indonesian Acids Industry"
      actionLabel="Download Report"
      href="/reports/indonesian-acids-industry"
      locale="en"
      lifted
    />,
  ),
  entry(
    "components/card/industry-sector/default",
    "w-[24.125rem]",
    <IndustrySectorCard
      photo={null}
      title="Water & Wastewater Treatment"
      href="/solutions/water-wastewater"
      locale="en"
    />,
  ),
  entry(
    "components/card/solution-industry/variant-1",
    "w-[24.125rem]",
    <SolutionIndustryCard {...SOLUTION} />,
  ),
  entry(
    "components/card/solution-industry/variant-2",
    "w-[24.125rem]",
    <SolutionIndustryCard {...SOLUTION} lifted />,
  ),
];
