import "server-only";

import {
  emptySiteLayout,
  type SiteSitemapEntry,
  type TenantSlug,
} from "@dilm/shared-types";

import type { ShellData } from "@/components/SiteShell";
import { getLayout } from "@/content/client";
import { ContentError } from "@/content/errors";
import type { Locale } from "@/tenant/locales";

export async function readShell(
  tenant: TenantSlug,
  locale: Locale,
  path: string,
  alternates?: SiteSitemapEntry["alternates"],
): Promise<ShellData> {
  try {
    return {
      tenant,
      locale,
      path,
      alternates,
      layout: await getLayout(tenant, locale),
    };
  } catch (error) {
    if (!(error instanceof ContentError)) throw error;
    console.error(
      `The layout for ${tenant} (${locale}) could not be read; showing an empty header and footer`,
      error,
    );
    return { tenant, locale, path, alternates, layout: emptySiteLayout() };
  }
}
