import {
  SITE_LAYOUT_ENDPOINT,
  SITE_MESSAGES_ENDPOINT,
  SITE_ROUTE_ENDPOINT,
  siteEndpointPath,
  type SiteIrDocuments,
  type SiteLayout,
  type SiteMessages,
  type SitePostListing,
  type SiteRoute,
} from "@dilm/shared-types";

import * as duniakimiaEn from "./duniakimia.en";
import * as duniakimiaId from "./duniakimia.id";
import * as indoacidEn from "./indoacid.en";
import * as indoacidId from "./indoacid.id";
import * as likutelagaEn from "./likutelaga.en";
import * as likutelagaId from "./likutelaga.id";

export type SavedSite = {
  layout: SiteLayout;
  routes: SiteRoute[];
  listings: { request: string; answer: SitePostListing }[];
  documents: { request: string; answer: SiteIrDocuments }[];
  messages: SiteMessages;
};

export const savedSites = [
  duniakimiaEn,
  duniakimiaId,
  indoacidEn,
  indoacidId,
  likutelagaEn,
  likutelagaId,
] as unknown as SavedSite[];

export function savedFixtures(): [string, unknown][] {
  return savedSites.flatMap(
    ({
      layout,
      routes,
      listings,
      documents,
      messages,
    }): [string, unknown][] => [
      [siteEndpointPath(SITE_MESSAGES_ENDPOINT, messages), messages],
      [siteEndpointPath(SITE_LAYOUT_ENDPOINT, layout), layout],
      ...routes.map((route): [string, unknown] => [
        siteEndpointPath(SITE_ROUTE_ENDPOINT, route, { path: route.path }),
        route,
      ]),
      ...[...listings, ...documents].map(
        ({ request, answer }): [string, unknown] => [request, answer],
      ),
    ],
  );
}
