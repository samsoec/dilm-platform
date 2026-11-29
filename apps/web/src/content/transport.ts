import "server-only";

import {
  SITE_LAYOUT_ENDPOINT,
  emptySiteLayout,
  siteEndpointPath,
  type SiteEnvelope,
  type SiteLayout,
  type SiteScope,
  type SiteTenant,
} from "@dilm/shared-types";

import { cmsFetch } from "../cms/signedFetch";

import { fixtureModeEnabled } from "./fixtureMode";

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
  return Object.fromEntries(
    tenants.flatMap((row): [string, unknown][] => {
      const scope = { tenant: row.tenant, locale: row.locale };
      const layout: SiteLayout = { ...scope, ...emptySiteLayout() };
      return [
        [fixtureKey("tenant", scope), row],
        [fixtureKey(SITE_LAYOUT_ENDPOINT, scope), layout],
      ];
    }),
  );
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
