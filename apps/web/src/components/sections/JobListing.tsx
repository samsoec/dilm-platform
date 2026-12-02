"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import { CareerOpeningCard } from "../cards/ContentCards";
import { SearchIcon, ChevronDownIcon } from "../icons";
import { SearchField, SelectField } from "../form/fields";
import { Pagination } from "../Pagination";
import {
  EMPTY_JOB_FILTER,
  distinct,
  filterJobs,
  jobFilterHref,
  jobFilterSearch,
  pageCountOf,
  parseJobFilter,
  type JobCardData,
  type JobFilterState,
} from "./jobFilter";

const ALL = "__all";
const URL_EVENT = "dilm:job-filter";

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

export type JobListingFilters = {
  search: boolean;
  department: boolean;
  location: boolean;
  jobType: boolean;
};

export function JobListing({
  locale,
  path,
  heading,
  jobs,
  filters,
  searchPlaceholder,
  emptyText,
  pageSize,
}: {
  locale: Locale;
  path: string;
  heading: ReactNode;
  jobs: JobCardData[];
  filters: JobListingFilters;
  searchPlaceholder: string;
  emptyText: string;
  pageSize: number;
}) {
  const copy = getDictionary(locale).jobs;
  const search = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const state = parseJobFilter(search);
  const top = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);

  const enabled = {
    search: filters.search,
    department: filters.department,
    location: filters.location,
    type: filters.jobType,
  };
  const matches = filterJobs(jobs, state, enabled);
  const pageCount = pageCountOf(matches.length, pageSize);
  const page = Math.min(state.page, pageCount);
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  function update(next: Partial<JobFilterState>, resetPage = true) {
    const merged = {
      ...EMPTY_JOB_FILTER,
      ...state,
      ...next,
      ...(resetPage ? { page: 1 } : {}),
    };
    const query = jobFilterSearch(merged);
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname,
    );
    window.dispatchEvent(new Event(URL_EVENT));
  }

  function onPageClick(event: globalThis.MouseEvent) {
    const link = (event.target as Element).closest("nav a");
    if (
      !link ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    update(
      {
        page: parseJobFilter(
          new URL(link.getAttribute("href")!, "http://x").search,
        ).page,
      },
      false,
    );
    top.current?.scrollIntoView({ block: "start" });
  }

  useEffect(() => {
    const node = pages.current;
    node?.addEventListener("click", onPageClick);
    return () => node?.removeEventListener("click", onPageClick);
  });

  const options = (values: string[], all: string) => [
    { value: ALL, label: all },
    ...values.map((value) => ({ value, label: value })),
  ];

  const typeKeys = distinct(jobs.map((job) => job.jobTypeKey));
  const typeLabel = (key: string) =>
    jobs.find((job) => job.jobTypeKey === key)?.jobType ?? key;

  const pick = (value: string) => (value === ALL ? "" : value);

  const hasFilters =
    filters.search || filters.department || filters.location || filters.jobType;

  return (
    <section
      data-block="jobListing"
      className="bg-surface-subtle px-[1.25rem] py-[2rem] layout:px-none layout:py-[5rem]"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col gap-[2rem] layout:gap-[3rem]"
      >
        {heading}
        <div ref={top} className="flex scroll-mt-[6rem] flex-col gap-[2rem]">
          {hasFilters ? (
            <div
              role="search"
              className="grid grid-cols-2 gap-[0.5rem] layout:grid-cols-[1fr_13.75rem_13.75rem_13.75rem]"
            >
              {filters.search ? (
                <SearchField
                  className="col-span-2 layout:col-span-1"
                  label={copy.search}
                  placeholder={searchPlaceholder || undefined}
                  value={state.q}
                  iconEnd={ChevronDownIcon}
                  onChange={(event) => update({ q: event.target.value })}
                />
              ) : null}
              {filters.department ? (
                <SelectField
                  hideLabel
                  label={copy.department}
                  options={options(
                    distinct(jobs.map((job) => job.department)),
                    copy.allDepartments,
                  )}
                  value={state.department || ALL}
                  onChange={(event) =>
                    update({ department: pick(event.target.value) })
                  }
                />
              ) : null}
              {filters.location ? (
                <SelectField
                  hideLabel
                  label={copy.location}
                  options={options(
                    distinct(jobs.map((job) => job.location)),
                    copy.allLocations,
                  )}
                  value={state.location || ALL}
                  onChange={(event) =>
                    update({ location: pick(event.target.value) })
                  }
                />
              ) : null}
              {filters.jobType ? (
                <SelectField
                  className="col-span-2 layout:col-span-1"
                  hideLabel
                  label={copy.jobType}
                  options={[
                    { value: ALL, label: copy.allJobTypes },
                    ...typeKeys.map((key) => ({
                      value: key,
                      label: typeLabel(key),
                    })),
                  ]}
                  value={state.type || ALL}
                  onChange={(event) =>
                    update({ type: pick(event.target.value) })
                  }
                />
              ) : null}
            </div>
          ) : null}
          <p role="status" className="sr-only">
            {matches.length} {copy.resultCount}
          </p>
          {matches.length === 0 ? (
            emptyText ? (
              <div className="flex flex-col items-center gap-[2rem] py-[2rem] text-center">
                <span className="flex size-[4rem] items-center justify-center text-icon-default">
                  <SearchIcon size={64} />
                </span>
                <h3 className="text-heading-5 text-text-default">
                  {emptyText}
                </h3>
              </div>
            ) : null
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-[1.25rem] layout:grid-cols-2">
                {visible.map((job) => (
                  <li key={job.id} className="flex">
                    <CareerOpeningCard
                      bordered
                      locale={locale}
                      href={job.href}
                      headingLevel={3}
                      category={job.department}
                      title={job.title}
                      description={job.summary}
                      employment={job.jobType}
                      location={job.location}
                    />
                  </li>
                ))}
              </ul>
              {pageCount > 1 ? (
                <div ref={pages}>
                  <Pagination
                    locale={locale}
                    current={page}
                    total={pageCount}
                    roomy
                    hrefForPage={(next) =>
                      jobFilterHref(path, { ...state, page: next })
                    }
                  />
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
