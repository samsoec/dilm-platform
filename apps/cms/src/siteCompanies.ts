import type { Payload, PopulateType } from "payload";

import {
  resolveBlockEntity,
  resolveContactEntityIds,
  type EntityContactSource,
  type EntityRef,
  type SiteCompany,
  type SiteMedia,
  type SiteScope,
} from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import { contactValues } from "./contactLists";
import { idOf, type Ref } from "./fields/link";
import type { Media, Tenant, TenantSetting } from "./payload-types";
import { toSiteMedia } from "./siteLayout";

type Row = Record<string, unknown> & { blockType?: string };

export type SiteCompanies = {
  layout: unknown[];
  companies: Record<string, SiteCompany>;
  currentCompanyId: number | null;
};

const COMPANY_BLOCKS: readonly string[] = [
  "groupShowcase",
  "entityContacts",
  "locationMap",
  "contactInquiry",
];

const SETTINGS_SELECT = {
  tenant: true,
  brand: {
    legalName: true,
    address: true,
    logoOnLight: true,
    logoOnDark: true,
  },
  contactEmail: true,
  contactPhone: true,
  contactEmails: true,
  contactPhones: true,
  waLink: true,
  profile: {
    coverImage: true,
    regions: true,
    mapLocation: true,
    googleMapsUrl: true,
    googleMapsEmbed: true,
  },
} as const;

const SETTINGS_POPULATE = {
  tenants: { slug: true },
  media: {
    alt: true,
    url: true,
    filename: true,
    mimeType: true,
    width: true,
    height: true,
    sizes: true,
    deletedAt: true,
  },
};

function isCompanyBlock(row: unknown): row is Row {
  return COMPANY_BLOCKS.includes((row as Row | null)?.blockType ?? "");
}

function text(value: string | null | undefined): string | null {
  return value?.trim() ? value : null;
}

function media(value: number | Media | null | undefined): SiteMedia | null {
  return typeof value === "object" && value !== null && !value.deletedAt
    ? toSiteMedia(value)
    : null;
}

function toCompany(
  tenant: Tenant,
  settings: TenantSetting | undefined,
): SiteCompany {
  const brand = settings?.brand;
  const profile = settings?.profile;
  return {
    id: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    domain: tenant.domain,
    brand: {
      legalName: text(brand?.legalName),
      address: text(brand?.address),
      logoOnLight: media(brand?.logoOnLight),
      logoOnDark: media(brand?.logoOnDark),
    },
    contact: {
      emails: contactValues(settings?.contactEmails, settings?.contactEmail),
      phones: contactValues(settings?.contactPhones, settings?.contactPhone),
      waLink: text(settings?.waLink),
    },
    profile: {
      coverImage: media(profile?.coverImage),
      regions: (profile?.regions ?? []).flatMap((region) =>
        text(region.name) ? [region.name] : [],
      ),
      mapLocation: {
        latitude: profile?.mapLocation?.latitude ?? null,
        longitude: profile?.mapLocation?.longitude ?? null,
      },
      googleMapsUrl: text(profile?.googleMapsUrl),
      googleMapsEmbed: text(profile?.googleMapsEmbed),
    },
  };
}

function withCompanyIds(
  row: Row,
  allIds: number[],
  currentCompanyId: number | null,
): Row {
  const known = (id: EntityRef) =>
    allIds.find((candidate) => String(candidate) === String(id));
  if (row.blockType === "locationMap") {
    const id = resolveBlockEntity(row.entity as EntityRef, currentCompanyId);
    return { ...row, entity: known(id) ?? null };
  }
  if (row.blockType === "contactInquiry") return row;
  const ids = resolveContactEntityIds({
    source:
      row.blockType === "entityContacts"
        ? (row.source as EntityContactSource)
        : "manual",
    picked: row.entities as EntityRef[] | undefined,
    allIds,
    currentEntityId: currentCompanyId,
  });
  return { ...row, entities: ids.flatMap((id) => known(id) ?? []) };
}

function idsShownBy(row: Row, currentCompanyId: number | null): unknown[] {
  if (row.blockType === "contactInquiry") return [currentCompanyId];
  if (row.blockType === "locationMap") return [row.entity];
  return row.entities as unknown[];
}

export async function withCompanies(
  payload: Payload,
  scope: SiteScope,
  layout: unknown[],
): Promise<SiteCompanies> {
  if (!layout.some(isCompanyBlock)) {
    return { layout, companies: {}, currentCompanyId: null };
  }
  const { docs } = await payload.find({
    collection: "tenants",
    where: { domain: { exists: true } },
    select: { name: true, slug: true, domain: true },
    sort: "id",
    depth: 0,
    pagination: false,
    overrideAccess: false,
    context: { ...SITE_READ_CONTEXT },
  });
  const tenants = docs as Tenant[];
  const allIds = tenants.map((tenant) => tenant.id);
  const currentCompanyId =
    tenants.find((tenant) => tenant.slug === scope.tenant)?.id ?? null;
  const rows = layout.map((row) =>
    isCompanyBlock(row) ? withCompanyIds(row, allIds, currentCompanyId) : row,
  );
  const wanted = new Set(
    rows
      .filter(isCompanyBlock)
      .flatMap((row) => idsShownBy(row, currentCompanyId))
      .flatMap((id) => idOf(id as Ref) ?? []),
  );
  const shown = tenants.filter((tenant) => wanted.has(String(tenant.id)));
  if (shown.length === 0) {
    return { layout: rows, companies: {}, currentCompanyId };
  }
  const found = await payload.find({
    collection: "tenant-settings",
    where: { tenant: { in: shown.map((tenant) => tenant.id) } },
    select: SETTINGS_SELECT,
    populate: SETTINGS_POPULATE as unknown as PopulateType,
    locale: scope.locale,
    fallbackLocale: "en",
    depth: 1,
    pagination: false,
    overrideAccess: false,
    context: { ...SITE_READ_CONTEXT },
  });
  const settings = found.docs as TenantSetting[];
  return {
    layout: rows,
    currentCompanyId,
    companies: Object.fromEntries(
      shown.map((tenant) => [
        String(tenant.id),
        toCompany(
          tenant,
          settings.find(
            (entry) => idOf(entry.tenant as Ref) === String(tenant.id),
          ),
        ),
      ]),
    ),
  };
}
