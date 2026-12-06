import type { Payload } from "payload";

import {
  emptySiteLayout,
  type SiteBrand,
  type SiteButton,
  type SiteFooter,
  type SiteHeader,
  type SiteLayout,
  type SiteLink,
  type SiteMedia,
  type SiteNavItem,
  type SiteScope,
} from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import { idOf, type LinkData, type Ref } from "./fields/link";
import { resolveLink } from "./fields/linkResolve";
import { contactValues } from "./contactLists";
import type { Footer, Header, Media, TenantSetting } from "./payload-types";
import { tenantIdOf } from "./siteApi";
import { readSitePublicationPage } from "./sitePublication";

export type LayoutLink = LinkData & {
  label?: string | null;
  newTab?: boolean | null;
};

type ToLink = (link: LayoutLink | null | undefined) => SiteLink;

type Documents = {
  header?: Header;
  footer?: Footer;
  settings?: TenantSetting;
};

type ReferenceCollectionSlug = NonNullable<
  NonNullable<NonNullable<Header["cta"]>["link"]>["reference"]
>["relationTo"];

export function text(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function referenceKey(link: LayoutLink): string | null {
  if (link.type !== "reference" || !link.reference) return null;
  const id = idOf(link.reference.value as Ref);
  return id ? `${link.reference.relationTo}:${id}` : null;
}

function linksOf({ header, footer }: Documents): LayoutLink[] {
  const links: (LayoutLink | null | undefined)[] = [
    ...(header?.navItems ?? []).flatMap((item) =>
      item.type === "dropdown"
        ? (item.children ?? []).map((child) => child.link)
        : [item.link],
    ),
    header?.cta?.enabled ? header.cta.link : null,
    ...(footer?.ctaBand?.buttons ?? []).map((button) => button.link),
    ...(footer?.linkColumns ?? []).flatMap((column) =>
      (column.links ?? []).map((row) => row.link),
    ),
    footer?.partOf?.enabled ? footer.partOf.link : null,
  ];
  return links.filter((link): link is LayoutLink => Boolean(link));
}

async function resolveHrefs(
  payload: Payload,
  scope: SiteScope,
  tenantId: number,
  links: LayoutLink[],
): Promise<Map<string, string | null>> {
  const wanted = new Map<ReferenceCollectionSlug, Set<string>>();
  for (const link of links) {
    const id = idOf(link.reference?.value as Ref);
    if (!referenceKey(link) || !id) continue;
    const collection = link.reference!.relationTo as ReferenceCollectionSlug;
    wanted.set(collection, (wanted.get(collection) ?? new Set()).add(id));
  }
  const hrefs = new Map<string, string | null>();
  await Promise.all(
    [...wanted].map(async ([collection, ids]) => {
      const found = await payload.find({
        collection,
        where: { id: { in: [...ids] } },
        select: {
          path: true,
          tenant: true,
          _status: true,
          deletedAt: true,
        } as never,
        locale: scope.locale,
        fallbackLocale: "en",
        draft: false,
        trash: false,
        depth: 0,
        pagination: false,
        overrideAccess: true,
      });
      const docs = found.docs as { id: number | string }[];
      for (const id of ids) {
        const doc = docs.find((candidate) => String(candidate.id) === id);
        hrefs.set(
          `${collection}:${id}`,
          await resolveLink(
            {
              type: "reference",
              reference: { relationTo: collection, value: doc ?? id },
            },
            { tenant: tenantId, locale: scope.locale, payload },
          ),
        );
      }
    }),
  );
  return hrefs;
}

export function toSiteMedia({
  id,
  alt,
  url,
  filename,
  mimeType,
  width,
  height,
  sizes,
}: Media): SiteMedia {
  return { id, alt, url, filename, mimeType, width, height, sizes };
}

async function readMedia(
  payload: Payload,
  scope: SiteScope,
  refs: Ref[],
): Promise<(ref: Ref) => SiteMedia | null> {
  const ids = refs.flatMap((ref) => idOf(ref) ?? []);
  const docs: Media[] =
    ids.length === 0
      ? []
      : (
          await payload.find({
            collection: "media",
            where: { id: { in: ids } },
            locale: scope.locale,
            fallbackLocale: "en",
            trash: false,
            depth: 0,
            pagination: false,
            overrideAccess: false,
            context: SITE_READ_CONTEXT,
          })
        ).docs;
  return (ref) => {
    const doc = docs.find((candidate) => String(candidate.id) === idOf(ref));
    return doc ? toSiteMedia(doc) : null;
  };
}

function toNavItem(
  item: NonNullable<Header["navItems"]>[number],
  toLink: ToLink,
): SiteNavItem {
  if (item.type === "dropdown") {
    return {
      type: "dropdown",
      label: text(item.label),
      links: (item.children ?? []).map((child) => toLink(child.link)),
    };
  }
  return { type: "link", link: toLink(item.link) };
}

function toHeader(
  header: Header,
  toLink: ToLink,
  searchHref: string | null,
): SiteHeader {
  const cta = header.cta;
  return {
    navItems: (header.navItems ?? []).map((item) => toNavItem(item, toLink)),
    showSearch: searchHref !== null,
    searchHref,
    showLanguageSwitcher: header.showLanguageSwitcher !== false,
    cta: cta?.enabled
      ? { ...toLink(cta.link), style: cta.style ?? "primary" }
      : null,
  };
}

function toFooter(
  footer: Footer,
  toLink: ToLink,
  mediaOf: (ref: Ref) => SiteMedia | null,
): SiteFooter {
  const partOf = footer.partOf;
  const partOfLink = partOf?.link ? toLink(partOf.link) : null;
  return {
    ctaBand: {
      eyebrow: text(footer.ctaBand?.eyebrow),
      heading: footer.ctaBand?.heading ?? null,
      buttons: (footer.ctaBand?.buttons ?? []).map((button): SiteButton => ({
        ...toLink(button.link),
        style: button.style,
      })),
    },
    linkColumns: (footer.linkColumns ?? []).map((column) => ({
      title: column.title ?? "",
      links: (column.links ?? []).map((row) => toLink(row.link)),
    })),
    brand: { description: text(footer.brand?.description) },
    contact: { show: footer.contact?.show !== false },
    partOf: partOf?.enabled
      ? {
          label: text(partOf.label),
          logo: mediaOf(partOf.logo),
          link: partOfLink?.href ? partOfLink : null,
        }
      : null,
    copyright: text(footer.copyright),
  };
}

function toBrand(
  settings: TenantSetting,
  mediaOf: (ref: Ref) => SiteMedia | null,
): SiteBrand {
  const brand = settings.brand;
  return {
    logoOnLight: mediaOf(brand?.logoOnLight),
    logoOnDark: mediaOf(brand?.logoOnDark),
    legalName: text(brand?.legalName),
    tagline: text(brand?.tagline),
    address: text(brand?.address),
    phones: contactValues(settings.contactPhones, settings.contactPhone),
    emails: contactValues(settings.contactEmails, settings.contactEmail),
    waLink: text(settings.waLink),
    socialLinks: (settings.socialLinks ?? []).map(({ platform, url }) => ({
      platform,
      url,
    })),
  };
}

async function readDocuments(
  payload: Payload,
  scope: SiteScope,
  tenantId: number,
): Promise<Documents> {
  const query = {
    where: { tenant: { equals: tenantId } },
    locale: scope.locale,
    fallbackLocale: "en" as const,
    depth: 0,
    limit: 1,
    overrideAccess: false,
    context: SITE_READ_CONTEXT,
  };
  const [header, footer, settings] = await Promise.all([
    payload.find({ ...query, collection: "header" }),
    payload.find({ ...query, collection: "footer" }),
    payload.find({
      ...query,
      collection: "tenant-settings",
      select: {
        brand: true,
        contactEmail: true,
        contactPhone: true,
        contactEmails: true,
        contactPhones: true,
        waLink: true,
        socialLinks: true,
      },
    }),
  ]);
  return {
    header: header.docs[0],
    footer: footer.docs[0],
    settings: settings.docs[0] as TenantSetting | undefined,
  };
}

export async function readSiteLinks(
  payload: Payload,
  scope: SiteScope,
  tenantId: number,
  links: LayoutLink[],
): Promise<ToLink> {
  const hrefs = await resolveHrefs(payload, scope, tenantId, links);
  return (link) => {
    const key = link ? referenceKey(link) : null;
    const typed =
      link?.type === "external" ? link.externalUrl : link?.internalPath;
    return {
      label: text(link?.label),
      href:
        link?.type === "reference"
          ? ((key && hrefs.get(key)) ?? null)
          : text(typed),
      newTab: link?.newTab === true,
    };
  };
}

export async function readSiteLayout(
  payload: Payload,
  scope: SiteScope,
): Promise<SiteLayout> {
  const empty = emptySiteLayout();
  const tenantId = await tenantIdOf(payload, scope.tenant);
  if (tenantId === null) return { ...scope, ...empty };
  const documents = await readDocuments(payload, scope, tenantId);
  const { header, footer, settings } = documents;
  const [publication, toLink, mediaOf] = await Promise.all([
    header?.showSearch === true
      ? readSitePublicationPage(payload, scope)
      : null,
    readSiteLinks(payload, scope, tenantId, linksOf(documents)),
    readMedia(payload, scope, [
      settings?.brand?.logoOnLight,
      settings?.brand?.logoOnDark,
      footer?.partOf?.enabled ? footer.partOf.logo : null,
    ]),
  ]);
  return {
    ...scope,
    header: header
      ? toHeader(header, toLink, publication?.paths[scope.locale] ?? null)
      : empty.header,
    footer: footer ? toFooter(footer, toLink, mediaOf) : empty.footer,
    brand: settings ? toBrand(settings, mediaOf) : empty.brand,
  };
}
