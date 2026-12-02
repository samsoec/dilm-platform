import { TENANT_SLUGS } from "@dilm/shared-types";
import type { Metadata } from "next";
import { locale, tenant } from "next/root-params";

import { readShell } from "@/rendering/readShell";
import { NotFoundBody } from "@/components/NotFoundBody";
import {
  BUILT_IN_NOT_FOUND,
  readNotFoundContent,
} from "@/rendering/notFoundContent";
import { DEFAULT_LOCALE, isLocale } from "@/tenant/locales";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NotFound() {
  const [rawTenant, rawLocale] = await Promise.all([tenant(), locale()]);
  const slug = TENANT_SLUGS.find((candidate) => candidate === rawTenant);
  const content =
    slug !== undefined && rawLocale !== undefined && isLocale(rawLocale)
      ? await readNotFoundContent(slug, rawLocale)
      : { message: BUILT_IN_NOT_FOUND, locale: DEFAULT_LOCALE };
  const shell =
    slug !== undefined ? await readShell(slug, content.locale, "/") : undefined;
  return <NotFoundBody {...content} shell={shell} />;
}
