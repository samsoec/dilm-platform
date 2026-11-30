import type { SiteSitemapEntry, TenantSlug } from "@dilm/shared-types";

import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/tenant/locales";

import { canonicalUrl } from "./site";

export type LocalizedSitemap = Record<Locale, SiteSitemapEntry[]>;

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ENTITIES[character]);
}

function location(tenant: TenantSlug, locale: Locale, path: string): string {
  return escapeXml(
    encodeURI(canonicalUrl(tenant, locale, path.split("/").filter(Boolean))),
  );
}

function urlElement(
  tenant: TenantSlug,
  locale: Locale,
  { path, alternates }: SiteSitemapEntry,
): string {
  const links = LOCALES.flatMap((other) => {
    const target = alternates[other];
    return target ? [[other, location(tenant, other, target)]] : [];
  });
  const fallback = links.find(([language]) => language === DEFAULT_LOCALE);
  if (fallback) links.push(["x-default", fallback[1]]);
  return [
    "  <url>",
    `    <loc>${location(tenant, locale, path)}</loc>`,
    ...links.map(
      ([language, href]) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${href}"/>`,
    ),
    "  </url>",
  ].join("\n");
}

export function sitemapXml(
  tenant: TenantSlug,
  sitemap: LocalizedSitemap,
): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...LOCALES.flatMap((locale) =>
      sitemap[locale].map((entry) => urlElement(tenant, locale, entry)),
    ),
    "</urlset>",
    "",
  ].join("\n");
}
