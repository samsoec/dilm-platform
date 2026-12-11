"use client";

import type { IrDocumentsBlock, SiteMedia } from "@dilm/shared-types";
import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import { ReportDownloadCard } from "../cards/IndustryCards";
import { Pagination } from "../Pagination";
import { Tabs } from "../Tabs";
import { tabPanelProps } from "../tabIds";
import { IrEmptyState } from "./IrEmptyState";

const URL_EVENT = "dilm:ir-documents";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(URL_EVENT, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(URL_EVENT, notify);
  };
}

const snapshot = () => window.location.search;

const serverSnapshot = () => "";

function searchWith(search: string, type: string, page: number): string {
  const params = new URLSearchParams(search);
  if (type) params.set("type", type);
  else params.delete("type");
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const query = params.toString();
  return query ? `?${query}` : "";
}

export type IrDocumentTab = {
  id: string;
  label: string;
  cards: { href: string; photo: SiteMedia | null; title: string }[];
};

export function IrDocumentGrid({
  locale,
  path,
  heading,
  tabs,
  pageSize,
  emptyState,
}: {
  locale: Locale;
  path: string;
  heading: ReactNode;
  tabs: IrDocumentTab[];
  pageSize: number;
  emptyState?: IrDocumentsBlock["emptyState"];
}) {
  const copy = getDictionary(locale).documents;
  const idBase = useId();
  const search = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const params = new URLSearchParams(search);
  const top = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);

  const active = tabs.find((tab) => tab.id === params.get("type")) ?? tabs[0];
  const cards = active?.cards ?? [];
  const pageCount = Math.max(1, Math.ceil(cards.length / pageSize));
  const requested = Number(params.get("page"));
  const page =
    Number.isInteger(requested) && requested > 1
      ? Math.min(requested, pageCount)
      : 1;
  const typeParam = (id: string) => (id === tabs[0]?.id ? "" : id);

  useEffect(() => {
    const row = top.current?.querySelector('[role="tablist"]');
    const tab = row?.querySelector('[aria-selected="true"]');
    if (!row || !tab) return;
    const outer = row.getBoundingClientRect();
    const inner = tab.getBoundingClientRect();
    if (inner.left >= outer.left && inner.right <= outer.right) return;
    row.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
  }, [active?.id]);

  function show(type: string, next: number) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${searchWith(window.location.search, type, next)}`,
    );
    window.dispatchEvent(new Event(URL_EVENT));
  }

  function onPageClick(event: globalThis.MouseEvent) {
    const link = (event.target as Element).closest("nav a");
    if (
      !link ||
      !active ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    const target = new URL(link.getAttribute("href")!, "http://x").searchParams;
    show(typeParam(active.id), Number(target.get("page") ?? 1));
    top.current?.scrollIntoView({ block: "start" });
  }

  useEffect(() => {
    const node = pages.current;
    node?.addEventListener("click", onPageClick);
    return () => node?.removeEventListener("click", onPageClick);
  });

  return (
    <div className="flex flex-col gap-[2rem] layout:gap-[2.5rem]">
      <div data-reveal className="empty:hidden">
        {heading}
      </div>
      <div ref={top} data-reveal className="flex min-w-none scroll-mt-[6rem]">
        <Tabs
          idBase={idBase}
          label={copy.typeTabsLabel}
          tabs={tabs.map(({ id, label }) => ({ id, label }))}
          surface="default"
          selectedId={active?.id}
          onSelect={(id) => show(typeParam(id), 1)}
        />
      </div>
      {active ? (
        <div
          key={active.id}
          {...tabPanelProps(idBase, active.id)}
          className="crossfade-in flex flex-col gap-[2rem]"
        >
          {cards.length > 0 ? (
            <ul
              data-reveal-stagger
              className="grid grid-cols-2 gap-[1.25rem] layout:grid-cols-3"
            >
              {cards
                .slice((page - 1) * pageSize, page * pageSize)
                .map((card) => (
                  <li key={card.href}>
                    <ReportDownloadCard
                      {...card}
                      actionLabel={copy.download}
                      locale={locale}
                      file
                      compact
                    />
                  </li>
                ))}
            </ul>
          ) : (
            <IrEmptyState emptyState={emptyState} />
          )}
          <div ref={pages} data-reveal className="empty:hidden">
            {pageCount > 1 ? (
              <Pagination
                locale={locale}
                current={page}
                total={pageCount}
                hrefForPage={(next) =>
                  `${path}${searchWith(search, typeParam(active.id), next)}`
                }
                roomy
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
