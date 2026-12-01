import { TENANT_SLUGS } from "@dilm/shared-types";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { readMeasurementId } from "@/analytics/measurementId";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/JsonLd";
import { ScrollReveal } from "@/components/ScrollReveal";
import { MAIN_ID } from "@/components/SiteShell";
import { designCheckMode } from "@/gallery/enabled";
import { getDictionary } from "@/i18n";
import { organizationJsonLd } from "@/seo/organization";
import { readSeoDefaults } from "@/seo/defaults";
import { isLocale } from "@/tenant/locales";

import { ibmPlexSans, inter, plusJakartaSans } from "@/styles/fonts";

import "@/styles/base.css";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ tenant: string; locale: string }>;
}) {
  const { tenant, locale } = await params;
  const slug = TENANT_SLUGS.find((candidate) => candidate === tenant);
  if (slug === undefined || !isLocale(locale)) notFound();
  const seo = await readSeoDefaults(slug, locale);
  const measurementId = await readMeasurementId(slug, locale);
  const dictionary = getDictionary(locale);
  return (
    <html
      lang={locale}
      data-tenant={slug}
      className={`${plusJakartaSans.variable} ${ibmPlexSans.variable} ${inter.variable}`}
    >
      <body>
        <a href={`#${MAIN_ID}`}>{dictionary.nav.skipToContent}</a>
        <JsonLd data={organizationJsonLd(slug, seo)} />
        {children}
        {designCheckMode(process.env) ? null : <ScrollReveal />}
        {measurementId === null ? null : (
          <Analytics measurementId={measurementId} />
        )}
      </body>
    </html>
  );
}
