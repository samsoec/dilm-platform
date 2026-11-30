import { beforeEach, describe, expect, it, vi } from "vitest";

import { sitemapTag, type SiteSitemapEntry } from "@dilm/shared-types";

import { GET } from "./route";

const { cache, answers } = vi.hoisted(() => ({
  cache: vi.fn(),
  answers: new Map<string, unknown>(),
}));

vi.mock("next/cache", () => ({
  unstable_cache: (
    read: () => Promise<unknown>,
    key: string[],
    options: { tags: string[] },
  ) => {
    cache(key, options.tags);
    return read;
  },
}));

vi.mock("@/cms/signedFetch", () => ({
  cmsFetch: async (path: string) =>
    answers.has(path)
      ? Response.json({ data: answers.get(path) })
      : Response.json({}, { status: 404 }),
}));

function publish(tenant: string, locale: string, entries: SiteSitemapEntry[]) {
  answers.set(`/api/site/sitemap?tenant=${tenant}&locale=${locale}`, {
    tenant,
    locale,
    entries,
  });
}

const get = (tenant: string) =>
  GET(new Request("http://internal.invalid/sitemap.xml"), {
    params: Promise.resolve({ tenant }),
  });

describe("/sitemap.xml", () => {
  beforeEach(() => {
    cache.mockClear();
    answers.clear();
    const home = { path: "/", alternates: { en: "/", id: "/" } };
    const about = {
      en: "/about",
      id: "/tentang",
    };
    publish("indoacid", "en", [home, { path: about.en, alternates: about }]);
    publish("indoacid", "id", [home, { path: about.id, alternates: about }]);
    publish("likutelaga", "en", [{ path: "/a&b", alternates: { en: "/a&b" } }]);
    publish("likutelaga", "id", []);
  });

  it("lists each locale's URL on the host's .com with its alternates", async () => {
    const response = await get("indoacid");
    expect(response.headers.get("content-type")).toContain("application/xml");
    const xml = await response.text();
    const origin = "https://indonesianacidsindustry.com";
    expect(xml.match(/<loc>[^<]*/g)).toEqual([
      `<loc>${origin}/en`,
      `<loc>${origin}/en/about`,
      `<loc>${origin}/id`,
      `<loc>${origin}/id/tentang`,
    ]);
    expect(xml).toContain(
      [
        `    <loc>${origin}/id/tentang</loc>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${origin}/en/about"/>`,
        `    <xhtml:link rel="alternate" hreflang="id" href="${origin}/id/tentang"/>`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}/en/about"/>`,
      ].join("\n"),
    );
    expect(xml).not.toContain("likutelaga");
  });

  it("answers a second host with its own URLs, escaped", async () => {
    const xml = await (await get("likutelaga")).text();
    expect(xml).toContain("<loc>https://likutelaga.com/en/a&amp;b</loc>");
    expect(xml).not.toContain('hreflang="id"');
    expect(xml).not.toContain("indonesianacidsindustry");
  });

  it("caches each host's reads under the tags a publish expires", async () => {
    await get("indoacid");
    await get("likutelaga");
    expect(cache.mock.calls).toEqual(
      ["indoacid", "likutelaga"].flatMap((tenant) =>
        ["en", "id"].map((locale) => [
          ["site", tenant, locale, "sitemap"],
          [`layout:${tenant}`, sitemapTag(tenant)],
        ]),
      ),
    );
  });

  it("answers 503 rather than an empty sitemap when the CMS fails", async () => {
    answers.clear();
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    const response = await get("indoacid");
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("answers 404 for an unknown tenant", async () => {
    expect((await get("nobody")).status).toBe(404);
  });
});
