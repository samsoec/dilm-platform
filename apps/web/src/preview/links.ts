import { PREVIEW_PARAM, isSitePath } from "@dilm/shared-types";

import { isLocale, type Locale } from "@/tenant/locales";

export function previewStamp(now: number = Date.now()): string {
  return now.toString(36);
}

export function previewHref(href: string, stamp: string, q?: string): string {
  const url = new URL(href, "http://preview.invalid");
  url.searchParams.set(PREVIEW_PARAM, stamp);
  if (q) url.searchParams.set("q", q);
  return `${url.pathname}${url.search}${url.hash}`;
}

export type PreviewTarget = {
  path: string;
  locale: Locale;
  sitePath: string;
};

export function previewTarget(value: string | null): PreviewTarget | null {
  if (!value || value.includes("\\") || !isSitePath(value)) return null;
  const [, locale = "", ...segments] = value.split("/");
  if (!isLocale(locale) || segments.some((part) => /^\.{1,2}$/.test(part))) {
    return null;
  }
  return { path: value, locale, sitePath: `/${segments.join("/")}` };
}
