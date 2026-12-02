import type { ComponentProps } from "react";

import { getDictionary } from "@/i18n";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { IconButton } from "./Button";
import { FOCUS_RING, WHOLE_PIXEL_HEIGHT } from "./classes";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

const SLOTS = 5;

export const GAP = "gap";

export function pageSlots(
  current: number,
  total: number,
): (number | typeof GAP)[] {
  if (total <= SLOTS) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 2) return [1, 2, 3, GAP, total];
  if (current >= total - 1) return [1, GAP, total - 2, total - 1, total];
  return [1, GAP, current, GAP, total];
}

const LABEL = `w-6xlarge text-center ${WHOLE_PIXEL_HEIGHT}`;

const ITEM_BASE =
  "inline-flex items-center justify-center rounded-xlarge text-body-2-bold";

const ITEM = `${ITEM_BASE} size-7xlarge layout:size-8xlarge`;

const ROOMY_ITEM = `${ITEM_BASE} size-8xlarge`;

export function PaginationItem({
  current = false,
  roomy = false,
  className,
  children,
  ...props
}: ComponentProps<"a"> & { current?: boolean; roomy?: boolean }) {
  const paint = current
    ? "bg-surface-brand-subtle text-text-brand"
    : "text-text-default hover:bg-surface-brand-subtle";
  return (
    <a
      {...props}
      aria-current={current ? "page" : undefined}
      className={[
        roomy ? ROOMY_ITEM : ITEM,
        "transition-interactive",
        FOCUS_RING,
        paint,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={LABEL}>{children}</span>
    </a>
  );
}

function mobileSlots(current: number, total: number): (number | typeof GAP)[] {
  if (total <= 4) return pageSlots(current, total);
  if (current <= 2) return [1, 2, GAP, total];
  if (current >= total - 1) return [1, GAP, total - 1, total];
  return [1, GAP, current, total];
}

export function Pagination({
  locale,
  current,
  total,
  hrefForPage,
  roomy = false,
}: {
  locale: Locale;
  current: number;
  total: number;
  hrefForPage: (page: number) => string;
  roomy?: boolean;
}) {
  if (total <= 1) return null;
  const { nav } = getDictionary(locale);

  function arrow(page: number, label: string, icon: typeof ArrowLeftIcon) {
    return page >= 1 && page <= total ? (
      <IconButton
        href={hrefForPage(page)}
        locale={locale}
        icon={icon}
        label={label}
      />
    ) : (
      <IconButton disabled icon={icon} label={label} />
    );
  }

  function list(
    slots: (number | typeof GAP)[],
    className: string,
    size: "default" | "roomy" = "default",
  ) {
    return (
      <ol className={className}>
        {slots.map((slot, index) => (
          <li key={slot === GAP ? `${GAP}-${index}` : slot} className="flex">
            {slot === GAP ? (
              <span
                className={`${size === "roomy" ? ROOMY_ITEM : ITEM} text-text-default`}
              >
                <span className={LABEL}>...</span>
              </span>
            ) : (
              <PaginationItem
                href={siteHref(locale, hrefForPage(slot))}
                current={slot === current}
                roomy={size === "roomy"}
              >
                {slot}
              </PaginationItem>
            )}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <nav
      aria-label={nav.pagination}
      className="flex w-full items-center justify-between gap-medium"
    >
      {arrow(current - 1, nav.previousPage, ArrowLeftIcon)}
      {roomy ? (
        <>
          {list(
            mobileSlots(current, total),
            "flex gap-xlarge layout:hidden",
            "roomy",
          )}
          {list(pageSlots(current, total), "hidden gap-xlarge layout:flex")}
        </>
      ) : (
        list(pageSlots(current, total), "flex gap-none layout:gap-xlarge")
      )}
      {arrow(current + 1, nav.nextPage, ArrowRightIcon)}
    </nav>
  );
}
