import type { ReactNode } from "react";

import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { FOCUS_RING, WHOLE_PIXEL_HEIGHT } from "./classes";

export function NavListItem({
  locale,
  href,
  current = false,
  rounded = false,
  children,
}: {
  locale: Locale;
  href: string;
  current?: boolean;
  rounded?: boolean;
  children: ReactNode;
}) {
  const paint = current
    ? "bg-information-100 text-text-information"
    : "bg-surface-default text-text-default hover:bg-information-100 hover:text-text-information";
  return (
    <a
      href={siteHref(locale, href)}
      aria-current={current ? "page" : undefined}
      className={`block w-full px-xxxlarge py-xlarge text-body-2 transition-interactive ${FOCUS_RING} ${paint} ${rounded ? "rounded-xlarge" : ""}`}
    >
      <span className={`block ${WHOLE_PIXEL_HEIGHT}`}>{children}</span>
    </a>
  );
}
