"use client";

import type { SiteMenuItem } from "@dilm/shared-types";
import { useEffect, useRef } from "react";

import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { tabItemClasses, WHOLE_PIXEL_WIDTH } from "./classes";

export function SectionMenu({
  locale,
  label,
  items,
}: {
  locale: Locale;
  label?: string;
  items: SiteMenuItem[];
}) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const row = list.current;
    const current = row?.querySelector<HTMLElement>("[aria-current]");
    if (!row || !current) return;
    row.scrollLeft +=
      current.getBoundingClientRect().left - row.getBoundingClientRect().left;
  }, [items]);

  return (
    <nav
      aria-label={label}
      className="min-w-none rounded-xxxlarge bg-surface-page p-xlarge layout:bg-surface-default"
    >
      <ul
        ref={list}
        className="flex gap-xlarge overflow-x-auto [scrollbar-width:none] layout:flex-col layout:overflow-visible"
      >
        {items.map((item) => (
          <li key={item.path} className="flex shrink-0">
            <a
              href={siteHref(locale, item.path)}
              aria-current={item.current ? "page" : undefined}
              className={`${tabItemClasses(item.current)} w-full max-layout:focus-visible:-outline-offset-2`}
            >
              <span className={WHOLE_PIXEL_WIDTH}>{item.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
