import type {
  SiteBlocks,
  SiteLocale,
  SiteRoute,
  TenantSlug,
} from "@dilm/shared-types";

export type Block = SiteBlocks[number];

export type QueryState = { q?: string; page?: string };

export type RenderContext = {
  tenant: TenantSlug;
  locale: SiteLocale;
  kind: SiteRoute["kind"];
  path: string;
  record?: SiteRoute["doc"];
  recordType: SiteRoute["context"]["recordType"];
  links: SiteRoute["context"]["links"];
  breadcrumbs: SiteRoute["context"]["breadcrumbs"];
  publicationPage: SiteRoute["context"]["publicationPage"];
  neighbours?: SiteRoute["context"]["neighbours"];
  companies: SiteRoute["context"]["companies"];
  currentCompanyId: SiteRoute["context"]["currentCompanyId"];
  query?: QueryState;
  draft: boolean;
};

export type BlockProps<T extends Block = Block> = {
  block: T;
  context: RenderContext;
};
