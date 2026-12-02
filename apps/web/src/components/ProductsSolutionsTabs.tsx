import type { ReactNode } from "react";

import type { Locale } from "@/tenant/locales";

import { ExploreCard } from "./cards/ExploreCard";
import { TabPanels } from "./TabPanels";

export type CatalogPanel = {
  label: string;
  cards: ReactNode[];
  exploreText: string;
  exploreLabel: string;
  exploreHref: string;
};

function CatalogGrid({
  panel,
  locale,
}: {
  panel: CatalogPanel;
  locale: Locale;
}) {
  return (
    <ul className="mx-px grid pb-xlarge grid-cols-1 gap-4xlarge layout:grid-cols-3">
      {panel.cards.map((card, index) => (
        <li key={index}>{card}</li>
      ))}
      <li>
        <ExploreCard
          text={panel.exploreText}
          actionLabel={panel.exploreLabel}
          href={panel.exploreHref}
          locale={locale}
        />
      </li>
    </ul>
  );
}

export function ProductsSolutionsTabs({
  idBase,
  label,
  locale,
  solutions,
  products,
  defaultSelected = "products",
}: {
  idBase: string;
  label: string;
  locale: Locale;
  solutions: CatalogPanel;
  products: CatalogPanel;
  defaultSelected?: "products" | "solutions";
}) {
  return (
    <TabPanels
      idBase={idBase}
      label={label}
      defaultSelectedId={defaultSelected}
      panels={[
        {
          id: "solutions",
          label: solutions.label,
          content: <CatalogGrid panel={solutions} locale={locale} />,
        },
        {
          id: "products",
          label: products.label,
          content: <CatalogGrid panel={products} locale={locale} />,
        },
      ]}
    />
  );
}
