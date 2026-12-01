import "server-only";

import { TENANT_SLUGS } from "@dilm/shared-types";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { SiteShell } from "@/components/SiteShell";
import { readSeoDefaults } from "@/seo/defaults";
import { buildMetadata } from "@/seo/metadata";
import { isLocale } from "@/tenant/locales";

import { BlockList } from "./BlockList";
import { resolveContent } from "./resolve";
import type { QueryState } from "./types";

export type ContentParams = {
  tenant: string;
  locale: string;
  segments?: string[];
};

function scopeOf({ tenant, locale }: ContentParams) {
  const slug = TENANT_SLUGS.find((candidate) => candidate === tenant);
  if (slug === undefined || !isLocale(locale)) notFound();
  return { tenant: slug, locale };
}

export async function contentMetadata(
  params: ContentParams,
): Promise<Metadata> {
  const { tenant, locale } = scopeOf(params);
  return buildMetadata({
    tenant,
    locale,
    segments: params.segments,
    defaults: await readSeoDefaults(tenant, locale),
  });
}

export async function renderContent(
  params: ContentParams,
  { draft, query }: { draft: boolean; query?: QueryState },
) {
  const { tenant, locale } = scopeOf(params);
  const resolution = await resolveContent(tenant, locale, params.segments, {
    draft,
  });
  if (resolution.type === "redirect") permanentRedirect(resolution.to);
  if (resolution.type === "not-found") notFound();
  const { kind, path, doc, layout, context } = resolution.route;
  return (
    <SiteShell>
      <BlockList
        layout={layout}
        context={{
          tenant,
          locale,
          kind,
          path,
          record: context.recordType ? doc : undefined,
          recordType: context.recordType,
          links: context.links,
          breadcrumbs: context.breadcrumbs,
          publicationPage: context.publicationPage,
          query,
          draft,
        }}
      />
    </SiteShell>
  );
}
