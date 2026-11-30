import type { Payload, PopulateType } from "payload";

import type { SiteScope } from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import { idOf, type Ref } from "./fields/link";
import type { PublicationPage } from "./siteRouting";

type StoredPage = {
  id: number | string;
  title?: string | null;
  path?: string | null;
  tenant?: unknown;
  _status?: string | null;
  deletedAt?: string | null;
};

type StoredSettings = {
  tenant?: unknown;
  routing?: { publicationPage?: number | string | StoredPage | null } | null;
};

export async function readSitePublicationPage(
  payload: Payload,
  scope: SiteScope,
): Promise<PublicationPage | null> {
  const { docs } = await payload.find({
    collection: "tenant-settings",
    where: { "tenant.slug": { equals: scope.tenant } },
    select: { tenant: true, routing: { publicationPage: true } },
    populate: {
      pages: {
        title: true,
        path: true,
        tenant: true,
        _status: true,
        deletedAt: true,
      },
      tenants: { slug: true },
    } as unknown as PopulateType,
    locale: scope.locale,
    fallbackLocale: "en",
    depth: 1,
    limit: 1,
    pagination: false,
    overrideAccess: false,
    context: { ...SITE_READ_CONTEXT },
  });
  const settings = docs[0] as unknown as StoredSettings | undefined;
  const page = settings?.routing?.publicationPage;
  if (typeof page !== "object" || !page) return null;
  if (page.deletedAt || page._status !== "published") return null;
  if (idOf(page.tenant as Ref) !== idOf(settings?.tenant as Ref)) return null;
  if (!page.title || !page.path) return null;
  return {
    id: String(page.id),
    title: page.title,
    paths: { [scope.locale]: page.path },
  };
}
