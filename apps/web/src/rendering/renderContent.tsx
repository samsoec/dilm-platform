import "server-only";

import { SHARED_PREVIEW_KINDS, TENANT_SLUGS } from "@dilm/shared-types";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";

import { PreviewBar } from "@/components/PreviewBar";
import { SiteShell } from "@/components/SiteShell";
import { previewHref, previewStamp } from "@/preview/links";
import { readSeoDefaults } from "@/seo/defaults";
import { buildMetadata } from "@/seo/metadata";
import { isLocale } from "@/tenant/locales";

import { headerVariantFor, needsNavbarSpacer } from "./headerVariant";
import { PageBody } from "./PageBody";
import { readShell } from "./readShell";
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
  { draft = false }: { draft?: boolean } = {},
): Promise<Metadata> {
  const { tenant, locale } = scopeOf(params);
  return buildMetadata({
    tenant,
    locale,
    segments: params.segments,
    defaults: await readSeoDefaults(tenant, locale),
    draft,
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
  const stamp = draft ? previewStamp() : "";
  if (resolution.type === "redirect") {
    if (draft && resolution.to.startsWith("/")) {
      redirect(previewHref(resolution.to, stamp, query?.q));
    }
    permanentRedirect(resolution.to);
  }
  if (resolution.type === "not-found") notFound();
  const { kind, path, doc, layout, context } = resolution.route;
  const shell = await readShell(tenant, locale, path, context.alternates);
  const named = doc as { title?: string | null; name?: string | null };
  const page = (
    <SiteShell
      shell={shell}
      headerVariant={headerVariantFor(layout)}
      navbarSpacer={needsNavbarSpacer(layout)}
    >
      <PageBody
        layout={layout}
        siblings={context.siblings}
        tabs={context.tabs}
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
          neighbours: context.neighbours,
          companies: context.companies,
          currentCompanyId: context.currentCompanyId,
          query,
          draft,
        }}
      />
    </SiteShell>
  );
  if (!draft) return page;
  return (
    <>
      <PreviewBar
        tenant={tenant}
        locale={locale}
        path={path}
        itemName={named.title || named.name || path}
        shared={SHARED_PREVIEW_KINDS.includes(kind)}
        listing={layout.some((block) => block.blockType === "postListing")}
        stamp={stamp}
        q={query?.q}
        alternates={context.alternates}
      />
      {page}
    </>
  );
}
