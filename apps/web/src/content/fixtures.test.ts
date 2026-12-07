import { SITE_LOCALES, TENANT_SLUGS, type SiteRoute } from "@dilm/shared-types";
import { describe, expect, it, vi } from "vitest";

import { getRoute } from "./client";
import { savedSites } from "./fixtures";
import { defaultFixtures, fixtureTransport } from "./transport";

vi.mock("next/cache", () => ({
  unstable_cache: (read: () => unknown) => read,
}));

const PAGES = [
  "publication",
  "career",
  "contact-us",
  "terms-and-conditions",
  "about-us/management-system",
];

const mediaFiles = (value: unknown): string[] =>
  JSON.stringify(value).match(/seed-[a-z]+-[a-z0-9-]+\.jpg/g) ?? [];

describe("saved page fixtures", () => {
  const transport = fixtureTransport(defaultFixtures());

  it("holds every company in every language", () => {
    expect(
      savedSites.map(({ layout }) => `${layout.tenant}.${layout.locale}`),
    ).toEqual(
      expect.arrayContaining(
        TENANT_SLUGS.flatMap((tenant) =>
          SITE_LOCALES.map((locale) => `${tenant}.${locale}`),
        ),
      ),
    );
  });

  it.each(PAGES)("answers /%s through the content client", async (slug) => {
    const route = await getRoute("duniakimia", "en", `/${slug}`, {
      transport,
    });
    expect(route?.kind).toBe("page");
    expect(route?.layout.length).toBeGreaterThan(0);
  });

  it("holds a publication and a job detail page, with their images", () => {
    for (const { routes } of savedSites) {
      const kind = (name: SiteRoute["kind"]) =>
        routes.find((route) => route.kind === name)!;
      expect(mediaFiles(kind("post"))).not.toHaveLength(0);
      expect(mediaFiles(kind("job"))).not.toHaveLength(0);
    }
  });
});
