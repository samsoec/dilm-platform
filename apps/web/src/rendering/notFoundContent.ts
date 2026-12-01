import "server-only";

import type { SiteNotFound, TenantSlug } from "@dilm/shared-types";

import { getNotFoundMessage } from "@/content/client";
import { ContentError } from "@/content/errors";
import { DEFAULT_LOCALE, type Locale } from "@/tenant/locales";

export const BUILT_IN_NOT_FOUND: SiteNotFound = {
  code: "404",
  title: "Looks Like This Page Is Missing",
  description:
    "The page you're looking for may have been moved, removed, or is no longer available. Let's get you back on track.",
  buttons: [
    { label: "Back to Homepage", href: "/", newTab: false, style: "primary" },
    { label: "Contact Us", href: "/contact-us", newTab: false, style: "text" },
  ],
};

export type NotFoundContent = { message: SiteNotFound; locale: Locale };

export async function readNotFoundContent(
  tenant: TenantSlug,
  locale: Locale,
): Promise<NotFoundContent> {
  const builtIn = { message: BUILT_IN_NOT_FOUND, locale: DEFAULT_LOCALE };
  try {
    const message = await getNotFoundMessage(tenant, locale);
    if (message) return { message, locale };
    console.warn(
      `No site-messages document for ${tenant} (${locale}); showing the built-in 404 copy`,
    );
  } catch (error) {
    if (!(error instanceof ContentError)) throw error;
    console.error(
      `The 404 message for ${tenant} (${locale}) could not be read; showing the built-in copy`,
      error,
    );
  }
  return builtIn;
}
