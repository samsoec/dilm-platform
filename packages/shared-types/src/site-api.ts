import type {
  Category,
  Footer,
  Header,
  Job,
  JobListingBlock,
  Media,
  Page,
  Post,
  Product,
  SharedPage,
  Solution,
  TenantSetting,
} from "./blocks.generated";
import type { DetailRecordType } from "./detail-templates";
import type { IrDocumentType } from "./ir-documents";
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
  searchHref: string | null;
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
  phones: string[];
  emails: string[];
  waLink: string | null;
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
      searchHref: null,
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
      phones: [],
      emails: [],
      waLink: null,
      socialLinks: [],
    },
  };
}

export const SITE_ROUTE_ENDPOINT = "route";

export const SITE_PATH_MAX_LENGTH = 512;

export const SITE_PREVIEW_HEADER = "x-dilm-preview-token";

export type SiteRouteDocs = {
  page: SiteRouteDoc<Page>;
  "shared-page": SiteRouteDoc<SharedPage>;
  product: SiteRouteDoc<Product>;
  solution: SiteRouteDoc<Solution>;
  job: SiteRouteDoc<Job>;
  post: SiteRouteDoc<Post>;
  category: SiteRouteDoc<Category>;
};

export type SiteRouteKind = keyof SiteRouteDocs;

type SiteRouteDoc<T> = Omit<T, "layout" | "updatedBy" | "trashedBy">;

type PageBlock = NonNullable<Page["layout"]>[number];

export type SiteBlock =
  Exclude<PageBlock, JobListingBlock> | (JobListingBlock & { items: Job[] });

export type SiteBlocks = SiteBlock[];

export type SiteCrumb = { label: string; href?: string };

export type SiteCompany = {
  id: number;
  slug: string;
  name: string;
  domain: string;
  brand: Pick<
    SiteBrand,
    "legalName" | "address" | "logoOnLight" | "logoOnDark"
  >;
  contact: {
    emails: string[];
    phones: string[];
    waLink: string | null;
  };
  profile: {
    coverImage: SiteMedia | null;
    regions: string[];
    mapLocation: { latitude: number | null; longitude: number | null };
    googleMapsUrl: string | null;
    googleMapsEmbed: string | null;
  };
};

export type SitePostNeighbours = {
  previous: SiteRouteDocs["post"] | null;
  next: SiteRouteDocs["post"] | null;
};

export type SiteMenuItem = { title: string; path: string; current: boolean };

export type SiteRouteContext = {
  recordType: DetailRecordType | null;
  links: Record<string, string>;
  breadcrumbs: SiteCrumb[];
  redirectTo: string | null;
  companies: Record<string, SiteCompany>;
  currentCompanyId: number | null;
  publicationPage: Required<SiteCrumb> | null;
  neighbours: SitePostNeighbours | null;
  siblings: SiteMenuItem[];
  tabs: { label: string } | null;
  alternates?: Partial<Record<SiteLocale, string>>;
};

export type SiteRouteContent = {
  [K in SiteRouteKind]: {
    kind: K;
    doc: SiteRouteDocs[K];
    layout: SiteBlocks;
    context: SiteRouteContext;
    tags: string[];
  };
}[SiteRouteKind];

export type SiteRoute = SiteScope & { path: string } & SiteRouteContent;

export const SITE_REDIRECT_ENDPOINT = "redirect";

export type SiteRedirect = { to: string; status: 301 };

export type SiteRedirectLookup = SiteScope & {
  path: string;
  redirect: SiteRedirect | null;
};

export function siteLinkKey(collection: string, id: number | string): string {
  return `${collection}:${id}`;
}

export const SITE_SITEMAP_ENDPOINT = "sitemap";

export type SiteSitemapEntry = {
  path: string;
  alternates: Partial<Record<SiteLocale, string>>;
};

export type SiteSitemap = SiteScope & { entries: SiteSitemapEntry[] };

export function sitemapTag(tenant: string): string {
  return `sitemap:${tenant}`;
}

export function layoutTag(tenant: string): string {
  return `layout:${tenant}`;
}

export function routeTag(
  tenant: string | null,
  locale: string,
  path: string,
): string {
  return `route:${tenant ?? "shared"}:${locale}:${path}`;
}

export function siteTag(scope: SiteScope, endpoint: string): string {
  return `site:${scope.tenant}:${scope.locale}:${endpoint}`;
}

export function listTag(scope: string, collection: string): string {
  return `list:${scope}:${collection}`;
}

export const SITE_MESSAGES_ENDPOINT = "messages";

export type SiteNotFound = {
  code: string | null;
  title: string;
  description: string | null;
  buttons: SiteButton[];
};

export type SiteMessages = SiteScope & { notFound: SiteNotFound | null };

export const SITE_POSTS_ENDPOINT = "posts";

export type SitePostListing = SiteScope & {
  query: string;
  featured: SiteRouteDocs["post"] | null;
  items: SiteRouteDocs["post"][];
  total: number;
  page: number;
  pageCount: number;
  links: Record<string, string>;
};

export function parentSitePath(path: string): string {
  return path.slice(0, path.lastIndexOf("/")) || "/";
}

export function isSitePath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= SITE_PATH_MAX_LENGTH &&
    (value === "/" || /^(\/[^/?#\s]+)+$/.test(value))
  );
}

export function sitePreviewSubject(scope: SiteScope, path: string): string {
  return `${SITE_ROUTE_ENDPOINT}:${scope.tenant}:${scope.locale}:${path}`;
}

export function siteEndpointPath(
  endpoint: string,
  scope: SiteScope,
  extra: Record<string, string> = {},
): string {
  const params = new URLSearchParams({
    tenant: scope.tenant,
    locale: scope.locale,
    ...extra,
  });
  const query = params.toString().replaceAll("+", "%20");
  return `${SITE_API_BASE}/${endpoint}?${query}`;
}

export function isSiteLocale(value: unknown): value is SiteLocale {
  return (SITE_LOCALES as readonly unknown[]).includes(value);
}

export const SITE_IR_DOCUMENTS_ENDPOINT = "ir-documents";

export type SiteIrDocument = {
  id: number;
  title: string;
  documentType: IrDocumentType;
  publishedDate: string;
  summary: string | null;
  coverImage: SiteMedia | null;
  url: string | null;
  filename: string | null;
  filesize: number | null;
};

export type SiteIrDocuments = SiteScope & {
  types: IrDocumentType[];
  items: SiteIrDocument[];
};
