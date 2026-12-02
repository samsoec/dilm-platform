import type { ReactNode } from "react";

import {
  ArticleCard,
  AwardCard,
  CareerOpeningCard,
  CertificatePreviewCard,
  CertificationCard,
  CertificationSummaryCard,
  ImpactStoryCard,
  NewsSummaryCard,
  RelatedArticleItem,
  TestimonialCard,
} from "@/components/cards/ContentCards";

import type { GalleryEntry } from "./registry";

function entry(id: string, width: string, card: ReactNode): GalleryEntry {
  return {
    id,
    frame: "fit",
    render: () => <div className={`max-w-full ${width}`}>{card}</div>,
  };
}

function states(
  id: string,
  width: string,
  names: readonly [string, string],
  card: (lifted: boolean) => ReactNode,
): GalleryEntry[] {
  return [
    entry(`${id}/${names[0]}`, width, card(false)),
    entry(`${id}/${names[1]}`, width, card(true)),
  ];
}

const BASE = { href: "/news/shipping", locale: "en", photo: null } as const;

const DESCRIPTION =
  "How coastal terminals and dedicated ISO tankers keep supply steady for industrial users.";

const ARTICLE = {
  ...BASE,
  category: "News & Updates",
  title: "Global Shipping Trends Industrial Buyers Should Watch",
  description: DESCRIPTION,
  date: "12 March 2026",
} as const;

const CERTIFICATION = {
  ...BASE,
  category: "Quality",
  title: "SNI Certification",
  description:
    "Surat persetujuan penggunaan tanda SNI for aluminium sulfate production, valid through 2027.",
} as const;

const AWARD = {
  ...BASE,
  category: "Award",
  title: "Best Chemical Distributor of the Year",
  description:
    "Recognised for reliable supply, safe handling and on-time delivery.",
  date: "2025",
} as const;

export const contentCardEntries: GalleryEntry[] = [
  ...states(
    "components/card/article",
    "w-[52.1875rem]",
    ["horizontal-default", "horizontal-hover"],
    (lifted) => (
      <ArticleCard
        {...ARTICLE}
        title="Global Shipping Trends for Industrial Buyers"
        layout="horizontal"
        lifted={lifted}
      />
    ),
  ),
  ...states(
    "components/card/article",
    "w-[21.875rem]",
    ["vertical-default", "vertical-hover"],
    (lifted) => (
      <ArticleCard
        {...ARTICLE}
        description="How coastal terminals and ISO tankers keep supply steady."
        layout="vertical"
        lifted={lifted}
      />
    ),
  ),
  ...states(
    "components/card/news-summary",
    "w-[20rem]",
    ["variant-1", "variant-2"],
    (lifted) => (
      <NewsSummaryCard
        {...ARTICLE}
        title="Global Shipping Trends Buyers Should Watch"
        description="Latest updates from DIL Group on products, logistics and sustainability."
        lifted={lifted}
      />
    ),
  ),
  entry(
    "components/card/career-opening/default",
    "w-[24.125rem]",
    <CareerOpeningCard
      href="/careers/process-engineer"
      locale="en"
      category="Engineering"
      title="Process Engineer"
      description="Support our operations and contribute to continuous improvements across our production processes."
      employment="Full-time"
      location="Jakarta, Indonesia"
    />,
  ),
  entry(
    "components/card/insight/default",
    "w-[24.125rem]",
    <CareerOpeningCard
      bordered
      href="/careers/process-engineer"
      locale="en"
      category="Engineering"
      title="Process Engineer"
      description="Support our operations and contribute to continuous improvements across our production processes."
      employment="Full-time"
      location="Jakarta, Indonesia"
    />,
  ),
  entry(
    "components/card/impact-story/default",
    "w-[36.875rem]",
    <ImpactStoryCard
      {...BASE}
      category="Community · Dunia Kimia"
      title="Supporting Early Childhood Education in Cilegon Communities"
      description="Discover how community engagement programmes are building lasting local partnerships."
    />,
  ),
  ...states(
    "components/card/certification",
    "w-[20rem]",
    ["insight", "variant2"],
    (lifted) => <CertificationCard {...CERTIFICATION} lifted={lifted} />,
  ),
  entry(
    "components/card/certification-summary/default",
    "w-[20rem]",
    <CertificationSummaryCard {...CERTIFICATION} />,
  ),
  entry(
    "components/card/article-related/default",
    "w-[26.125rem]",
    <RelatedArticleItem
      href="/news/shipping"
      locale="en"
      index={1}
      category="News & Updates"
      title="Global Shipping Trends Industrial Buyers Should Watch"
      date="12 March 2026"
    />,
  ),
  {
    id: "components/card/article-related/variant2",
    frame: "fit",
    render: () => (
      <div className="w-[26.125rem] max-w-full">
        <RelatedArticleItem
          href="/news/shipping"
          locale="en"
          index={1}
          category="News & Updates"
          title="Global Shipping Trends Industrial Buyers Should Watch"
          date="12 March 2026"
          lifted
        />
      </div>
    ),
  },
  ...states(
    "components/card/certificate-preview",
    "w-[17.8125rem]",
    ["default", "variant2"],
    (lifted) => (
      <CertificatePreviewCard
        {...BASE}
        actionLabel="View Certificate"
        lifted={lifted}
      />
    ),
  ),
  entry(
    "components/card/testimonial/default",
    "w-[54.1875rem]",
    <TestimonialCard
      quote="In our continuous nickel leaching operations, batch consistency and delivery punctuality are non-negotiable. DILM's ecosystem approach—having synchronized buffer stock at coastal terminals and dedicated ISO tankers—has guaranteed 100% operational uptime for our facility over the past four years without a single off-spec batch."
      name="Hendra P."
      position="Vice President of Supply Chain & Plant Operations"
      initials="HP"
    />,
  ),
  ...states(
    "components/card/award",
    "w-[31.25rem]",
    ["horizontal-default", "horizontal-hover"],
    (lifted) => <AwardCard {...AWARD} layout="horizontal" lifted={lifted} />,
  ),
  ...states(
    "components/card/award",
    "w-[21.875rem]",
    ["vertical-default", "vertical-hover"],
    (lifted) => (
      <AwardCard
        {...AWARD}
        title="Best Chemical Distributor"
        description="Recognised for reliable supply, safe handling and on-time delivery across the archipelago and beyond."
        layout="vertical"
        lifted={lifted}
      />
    ),
  ),
];
