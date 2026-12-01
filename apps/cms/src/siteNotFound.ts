import type { Payload } from "payload";

import type { SiteMessages, SiteScope } from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import { parseSiteScope, siteError, siteOk, tenantIdOf } from "./siteApi";
import { readSiteLinks, text } from "./siteLayout";

export async function readSiteMessages(
  payload: Payload,
  scope: SiteScope,
): Promise<SiteMessages> {
  const tenantId = await tenantIdOf(payload, scope.tenant);
  if (tenantId === null) return { ...scope, notFound: null };
  const found = await payload.find({
    collection: "site-messages",
    where: { tenant: { equals: tenantId } },
    select: { notFound: true },
    locale: scope.locale,
    fallbackLocale: "en",
    depth: 0,
    limit: 1,
    overrideAccess: false,
    context: SITE_READ_CONTEXT,
  });
  const notFound = found.docs[0]?.notFound;
  const title = text(notFound?.title);
  if (!notFound || !title) return { ...scope, notFound: null };
  const buttons = notFound.buttons ?? [];
  const toLink = await readSiteLinks(
    payload,
    scope,
    tenantId,
    buttons.map((button) => button.link),
  );
  return {
    ...scope,
    notFound: {
      code: text(notFound.code),
      title,
      description: text(notFound.description),
      buttons: buttons.map((button) => ({
        ...toLink(button.link),
        style: button.style,
      })),
    },
  };
}

export async function handleSiteMessages(
  request: Request,
  connect: () => Promise<Payload>,
): Promise<Response> {
  const scope = parseSiteScope(new URL(request.url));
  if (scope instanceof Response) return scope;
  try {
    return siteOk(await readSiteMessages(await connect(), scope));
  } catch (error) {
    console.error("The site messages read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}
