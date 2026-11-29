import type { Footer, Header, Media, TenantSetting } from "./blocks.generated";
import { LOCALES, type Locale } from "./locales";
import type { TenantSlug } from "./tenant";

export const SITE_LOCALES = LOCALES;

export type SiteLocale = Locale;

export const SITE_API_BASE = "/api/site";

export const SITE_ERROR_CODES = [
  "bad-request",
  "not-found",
  "unavailable",
] as const;

export type SiteErrorCode = (typeof SITE_ERROR_CODES)[number];

export type SiteScope = { tenant: TenantSlug; locale: SiteLocale };

export type SiteEnvelope<T> = { data: T };

export type SiteErrorEnvelope = {
  error: { code: SiteErrorCode; message: string };
};

export type SiteTenant = SiteScope & {
  seo: {
    title: string | null;
    description: string | null;
    ogImageUrl: string | null;
  };
  analyticsId: string | null;
};

export type SiteJob = SiteScope & { id: number; title: string };

export function siteJobEndpoint(id: number): string {
  return `jobs/${id}`;
}

export const SITE_LAYOUT_ENDPOINT = "layout";

type NavRow = NonNullable<Header["navItems"]>[number];
type FooterCta = Footer["ctaBand"];
type SocialRow = NonNullable<TenantSetting["socialLinks"]>[number];

export type SiteMedia = Pick<
  Media,
  "id" | "alt" | "url" | "filename" | "mimeType" | "width" | "height" | "sizes"
>;

export type SiteLink = {
  label: string | null;
  href: string | null;
  newTab: boolean;
};

export type SiteButton = SiteLink & {
  style: NonNullable<FooterCta["buttons"]>[number]["style"];
};

export type SiteNavItem =
  | { type: Extract<NavRow["type"], "link">; link: SiteLink }
  | {
      type: Extract<NavRow["type"], "dropdown">;
      label: string | null;
      links: SiteLink[];
    };

export type SiteHeader = {
  navItems: SiteNavItem[];
  showSearch: boolean;
  showLanguageSwitcher: boolean;
  cta: SiteButton | null;
};

export type SiteFooter = {
  ctaBand: {
    eyebrow: string | null;
    heading: NonNullable<FooterCta["heading"]> | null;
    buttons: SiteButton[];
  };
  linkColumns: { title: string; links: SiteLink[] }[];
  brand: { description: string | null };
  contact: { show: boolean };
  partOf: {
    label: string | null;
    logo: SiteMedia | null;
    link: SiteLink | null;
  } | null;
  copyright: string | null;
};

export type SiteBrand = {
  logoOnLight: SiteMedia | null;
  logoOnDark: SiteMedia | null;
  legalName: string | null;
  tagline: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  socialLinks: Pick<SocialRow, "platform" | "url">[];
};

export type SiteLayoutContent = {
  header: SiteHeader;
  footer: SiteFooter;
  brand: SiteBrand;
};

export type SiteLayout = SiteScope & SiteLayoutContent;

export function emptySiteLayout(): SiteLayoutContent {
  return {
    header: {
      navItems: [],
      showSearch: false,
      showLanguageSwitcher: true,
      cta: null,
    },
    footer: {
      ctaBand: { eyebrow: null, heading: null, buttons: [] },
      linkColumns: [],
      brand: { description: null },
      contact: { show: false },
      partOf: null,
      copyright: null,
    },
    brand: {
      logoOnLight: null,
      logoOnDark: null,
      legalName: null,
      tagline: null,
      address: null,
      phone: null,
      email: null,
      socialLinks: [],
    },
  };
}

export function siteEndpointPath(endpoint: string, scope: SiteScope): string {
  const params = new URLSearchParams({
    tenant: scope.tenant,
    locale: scope.locale,
  });
  return `${SITE_API_BASE}/${endpoint}?${params.toString()}`;
}

export function isSiteLocale(value: unknown): value is SiteLocale {
  return (SITE_LOCALES as readonly unknown[]).includes(value);
}
