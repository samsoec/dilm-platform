import "server-only";

import {
  SITE_LAYOUT_ENDPOINT,
  SITE_REDIRECT_ENDPOINT,
  SITE_ROUTE_ENDPOINT,
  SITE_SITEMAP_ENDPOINT,
  emptySiteLayout,
  siteEndpointPath,
  type SiteEnvelope,
  type SiteLayout,
  type SiteRedirectLookup,
  type SiteRoute,
  type SiteScope,
  type SiteSitemap,
  type SiteTenant,
} from "@dilm/shared-types";

import { cmsFetch } from "../cms/signedFetch";

import { fixtureModeEnabled } from "./fixtureMode";
import { savedFixtures } from "./fixtures";

export type Transport = (
  path: string,
  init: { signal: AbortSignal; headers?: Record<string, string> },
) => Promise<Response>;

export type Fixtures = Record<string, unknown>;

export function fixtureKey(endpoint: string, scope: SiteScope): string {
  return siteEndpointPath(endpoint, scope);
}

export function fixtureTransport(fixtures: Fixtures): Transport {
  return async (path) => {
    if (!(path in fixtures)) {
      return Response.json(
        { error: { code: "not-found", message: "No fixture." } },
        { status: 404 },
      );
    }
    const body: SiteEnvelope<unknown> = { data: fixtures[path] };
    return Response.json(body);
  };
}

export const FIXTURE_LEGACY_PATH = "/old-home";

function routeFixtures(scope: SiteScope): [string, unknown][] {
  const home = {
    ...scope,
    path: "/",
    kind: "shared-page",
    doc: { id: 1, title: "Home", path: "/" },
    layout: [{ id: "contacts", blockType: "entityContacts" }],
    context: {
      recordType: null,
      links: {},
      breadcrumbs: [],
      redirectTo: null,
      companies: {},
      currentCompanyId: null,
    },
    tags: [],
  } as unknown as SiteRoute;
  const moved: SiteRedirectLookup = {
    ...scope,
    path: FIXTURE_LEGACY_PATH,
    redirect: { to: "/", status: 301 },
  };
  const sitemap: SiteSitemap = {
    ...scope,
    entries: [{ path: "/", alternates: { en: "/", id: "/" } }],
  };
  return [
    [siteEndpointPath(SITE_SITEMAP_ENDPOINT, scope), sitemap],
    [siteEndpointPath(SITE_ROUTE_ENDPOINT, scope, { path: home.path }), home],
    [
      siteEndpointPath(SITE_REDIRECT_ENDPOINT, scope, { path: moved.path }),
      moved,
    ],
  ];
}

export const defaultFixtures = (): Fixtures => {
  const tenants: SiteTenant[] = (
    [
      ["indoacid", "Indonesian Acids Industry"],
      ["duniakimia", "Dunia Kimia Utama"],
      ["likutelaga", "Liku Telaga"],
    ] as const
  ).flatMap(([tenant, name]) =>
    (["en", "id"] as const).map((locale) => ({
      tenant,
      locale,
      seo: { title: name, description: null, ogImageUrl: null },
      analyticsId: null,
    })),
  );
  return Object.fromEntries([
    ...tenants.flatMap((row): [string, unknown][] => {
      const scope = { tenant: row.tenant, locale: row.locale };
      const layout: SiteLayout = { ...scope, ...emptySiteLayout() };
      return [
        [fixtureKey("tenant", scope), row],
        [fixtureKey(SITE_LAYOUT_ENDPOINT, scope), layout],
        ...routeFixtures(scope),
      ];
    }),
    ...savedFixtures(),
  ]);
};

export function selectTransport(
  env: Record<string, string | undefined> = process.env,
  fetcher: typeof fetch = fetch,
): Transport {
  if (fixtureModeEnabled(env)) {
    return fixtureTransport(defaultFixtures());
  }
  return (path, init) => cmsFetch(path, env, fetcher, init);
}
