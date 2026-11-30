import { TENANT_SLUGS } from "@dilm/shared-types";

import { getSitemap } from "@/content/client";
import { sitemapXml, type LocalizedSitemap } from "@/seo/sitemap";
import { LOCALES } from "@/tenant/locales";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tenant: string }> },
) {
  const { tenant } = await params;
  const slug = TENANT_SLUGS.find((candidate) => candidate === tenant);
  if (slug === undefined) return new Response("Not Found", { status: 404 });
  let sitemap: LocalizedSitemap;
  try {
    sitemap = Object.fromEntries(
      await Promise.all(
        LOCALES.map(
          async (locale) => [locale, await getSitemap(slug, locale)] as const,
        ),
      ),
    ) as LocalizedSitemap;
  } catch (error) {
    console.error("The sitemap could not be read", error);
    return new Response("Service Unavailable", {
      status: 503,
      headers: { "cache-control": "no-store" },
    });
  }
  return new Response(sitemapXml(slug, sitemap), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
