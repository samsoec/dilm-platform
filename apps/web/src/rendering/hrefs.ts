import { TENANT_DOMAINS, isSitePath } from "@dilm/shared-types";

import { localizedHref } from "@/i18n";
import { isLocale, type Locale } from "@/tenant/locales";

export function sitePath(segments: readonly string[] = []): string | null {
  const path = `/${segments.filter(Boolean).join("/")}`;
  return isSitePath(path) ? path : null;
}

function hasLocale(path: string): boolean {
  return isLocale(path.split(/[/?#]/)[1] ?? "");
}

export function siteHref(locale: Locale, href: string): string {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return hasLocale(href) ? href : localizedHref(locale, href);
  }
  const url = URL.canParse(href) ? new URL(href) : null;
  if (
    !url ||
    !Object.values<string>(TENANT_DOMAINS).includes(url.hostname) ||
    hasLocale(url.pathname)
  ) {
    return href;
  }
  url.pathname = localizedHref(locale, url.pathname);
  return url.toString();
}
