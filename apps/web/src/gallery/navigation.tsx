import { Breadcrumb } from "@/components/Breadcrumb";
import { Chip } from "@/components/Chip";
import { FaqItem } from "@/components/Faq";
import { PlaceholderIcon } from "@/components/icons";
import { NavListItem } from "@/components/NavListItem";
import { Pagination, PaginationItem } from "@/components/Pagination";
import { Switch } from "@/components/Switch";
import { TabItem, Tabs, type TabsOrientation } from "@/components/Tabs";

import type { GalleryEntry } from "./registry";

const icon = <PlaceholderIcon size={20} />;

const tabs = ["one", "two", "three"].map((id) => ({
  id,
  label: "Item Tab",
  icon,
}));

const tabsEntries = (["horizontal", "vertical"] as TabsOrientation[]).map(
  (orientation): GalleryEntry => ({
    id: `components/tabs/${orientation}`,
    frame: "fit",
    render: () => (
      <Tabs
        idBase={`gallery-${orientation}`}
        label="Tabs"
        orientation={orientation}
        tabs={tabs}
      />
    ),
  }),
);

const tabItemEntries = ["inactive", "hover", "active"].map(
  (state): GalleryEntry => ({
    id: `components/tab-item/${state}`,
    frame: "fit",
    render: () => (
      <TabItem selected={state === "active"} icon={icon}>
        Item Tab
      </TabItem>
    ),
  }),
);

const paginationItemEntries = ["primary", "variant2"].map(
  (state): GalleryEntry => ({
    id: `components/pagination-item/${state}`,
    frame: "fit",
    render: () => (
      <PaginationItem href="#" current={state === "primary"}>
        10
      </PaginationItem>
    ),
  }),
);

const faqEntries = ["collapse", "expand"].map((state): GalleryEntry => ({
  id: `components/faq/${state}`,
  frame: "fit",
  render: () => (
    <div className="w-[35rem] max-w-full">
      <FaqItem
        key={state}
        title="Supply Chain Technology"
        defaultOpen={state === "expand"}
        aside={<Switch label="Supply Chain Technology" />}
      >
        Technology-enabled operations to improve inventory accuracy, visibility,
        and operational efficiency.
      </FaqItem>
    </div>
  ),
}));

const switchEntries = ["no", "yes"].map((state): GalleryEntry => ({
  id: `components/switch/${state}`,
  frame: "fit",
  render: () => (
    <Switch key={state} label="Switch" defaultChecked={state === "yes"} />
  ),
}));

const navListEntries = ["default", "variant2"].map((state): GalleryEntry => ({
  id: `components/nav-list-item/${state}`,
  frame: "fit",
  render: () => (
    <div className="w-[19rem] max-w-full">
      <NavListItem locale="en" href="/" current={state === "variant2"}>
        Navigation List 1
      </NavListItem>
    </div>
  ),
}));

export const navigationEntries: GalleryEntry[] = [
  {
    id: "components/breadcrumb/default",
    frame: "fit",
    render: () => (
      <Breadcrumb
        locale="en"
        items={[
          { label: "Our Products", href: "/" },
          { label: "Detail PRoduct" },
        ]}
      />
    ),
  },
  ...tabsEntries,
  ...tabItemEntries,
  ...paginationItemEntries,
  {
    id: "components/pagination/default",
    frame: "fit",
    render: () => (
      <div className="w-[75rem] max-w-full">
        <Pagination
          locale="en"
          current={1}
          total={10}
          hrefForPage={(page) => `/?page=${page}`}
        />
      </div>
    ),
  },
  {
    id: "components/chip/default",
    frame: "fit",
    render: () => <Chip>Chips</Chip>,
  },
  ...faqEntries,
  ...switchEntries,
  ...navListEntries,
];
