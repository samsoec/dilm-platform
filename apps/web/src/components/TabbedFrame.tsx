import type { SiteMenuItem } from "@dilm/shared-types";
import type { ReactNode } from "react";

import type { Locale } from "@/tenant/locales";

import { SectionMenu } from "./SectionMenu";

export function TabbedFrame({
  locale,
  label,
  items,
  children,
}: {
  locale: Locale;
  label?: string;
  items: SiteMenuItem[];
  children: ReactNode;
}) {
  return (
    <div
      data-section="investor-content"
      className="bg-surface-subtle px-4xlarge py-7xlarge layout:pt-none layout:pb-10xlarge"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:flex-row layout:items-start layout:gap-10xlarge">
        <div
          data-reveal
          className="min-w-none layout:w-[17.8125rem] layout:pt-11xlarge"
        >
          <SectionMenu locale={locale} label={label} items={items} />
        </div>
        <div className="min-w-none layout:flex-1 layout:pt-11xlarge">
          {children}
        </div>
      </div>
    </div>
  );
}
