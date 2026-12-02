import { render } from "@testing-library/react";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";
import { handleLegacy } from "@/rendering/legacy";

import * as twin from "../../../query/[tenant]/[locale]/[[...segments]]/page";
import Page, { dynamicParams, generateStaticParams, revalidate } from "./page";

const draft = vi.hoisted(() => ({ isEnabled: false }));
const tagged = vi.hoisted(() => [] as string[][]);

vi.mock("next/headers", () => ({ draftMode: async () => draft }));
vi.mock("next/cache", () => ({
  unstable_cache: (
    read: () => unknown,
    _key: string[],
    options: { tags: string[] },
  ) => {
    tagged.push(options.tags);
    return read;
  },
}));

type Found = {
  kind?: string;
  doc?: unknown;
  layout?: unknown[];
  recordType?: string;
  redirectTo?: string;
};

let routes: Record<string, Found> = {};
let redirects: Record<string, string> = {};
let reads: string[] = [];

async function cms(input: string | URL) {
  const url = new URL(String(input));
  const endpoint = url.pathname.split("/").pop()!;
  const tenant = url.searchParams.get("tenant")!;
  const locale = url.searchParams.get("locale")!;
  const path = url.searchParams.get("path")!;
  const id = `${tenant}:${locale}:${path}`;
  reads.push(`${endpoint} ${id}`);
  const scope = { tenant, locale, path };
  if (endpoint === "redirect") {
    const to = redirects[id];
    return Response.json({
      data: { ...scope, redirect: to ? { to, status: 301 } : null },
    });
  }
  const found = routes[id] ?? routes[`*:${locale}:${path}`];
  if (!found) return Response.json({}, { status: 404 });
  return Response.json({
    data: {
      ...scope,
      kind: found.kind ?? "page",
      doc: found.doc ?? { id: 1 },
      layout: found.layout ?? [],
      context: {
        recordType: found.recordType ?? null,
        links: {},
        breadcrumbs: [],
        redirectTo: found.redirectTo ?? null,
        companies: {},
        currentCompanyId: null,
      },
      tags: [],
    },
  });
}

const section = (blockType: string, more: object = {}) => ({
  id: blockType,
  blockType,
  ...more,
});

function open(tenant: string, segments?: string[], locale = "en") {
  return Page({ params: Promise.resolve({ tenant, locale, segments }) });
}

async function blocksOf(ui: Awaited<ReturnType<typeof open>>) {
  const { container, unmount } = render(ui);
  const found = [...container.querySelectorAll("main > *")].map((node) => [
    node.textContent,
    node.getAttribute("data-company"),
  ]);
  unmount();
  return found;
}

const digest = (expected: string) => ({
  digest: expect.stringContaining(expected),
});
const NOT_FOUND = digest("NEXT_HTTP_ERROR_FALLBACK;404");

beforeEach(() => {
  routes = {};
  redirects = {};
  reads = [];
  tagged.length = 0;
  draft.isEnabled = false;
  vi.stubEnv("CMS_URL", "https://cms.example");
  vi.stubGlobal("fetch", vi.fn(cms));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("catch-all page", () => {
  it("is rendered on demand with a one-day backstop", () => {
    expect(generateStaticParams()).toEqual([]);
    expect(dynamicParams).toBe(true);
    expect(revalidate).toBe(86_400);
  });

  it("gives two tenants their own page on the same path", async () => {
    routes = {
      "indoacid:en:/about": { layout: [section("heroCarousel")] },
      "likutelaga:en:/about": {
        layout: [section("timeline", { anchorId: "history" })],
      },
    };
    const first = await open("indoacid", ["about"]);
    const second = await open("likutelaga", ["about"]);
    expect(await blocksOf(first)).toEqual([["heroCarousel", "indoacid"]]);
    expect(await blocksOf(second)).toEqual([
      ["timeline #history", "likutelaga"],
    ]);
  });

  it("renders a shared page for each of the three companies", async () => {
    routes = {
      "*:en:/group-overview": {
        kind: "shared-page",
        layout: [section("heroCarousel")],
      },
    };
    for (const tenant of ["indoacid", "duniakimia", "likutelaga"]) {
      const ui = await open(tenant, ["group-overview"]);
      expect(await blocksOf(ui)).toEqual([["heroCarousel", tenant]]);
    }
  });

  it("caches the read under the route and layout tags", async () => {
    routes = { "indoacid:id:/a/b": {} };
    await open("indoacid", ["a", "b"], "id");
    expect(tagged[0]).toEqual(
      expect.arrayContaining([
        "layout:indoacid",
        "route:indoacid:id:/a/b",
        "route:shared:id:/a/b",
      ]),
    );
  });

  it("is not found for another company's post", async () => {
    const path = "/publication/news/hello";
    routes = { [`likutelaga:en:${path}`]: { kind: "post" } };
    await expect(
      open("indoacid", path.slice(1).split("/")),
    ).rejects.toMatchObject(NOT_FOUND);
  });

  it("answers a container page with a permanent redirect", async () => {
    routes = { "indoacid:id:/company": { redirectTo: "/company/history" } };
    await expect(open("indoacid", ["company"], "id")).rejects.toMatchObject(
      digest(";/id/company/history;308"),
    );
    expect(reads).toEqual(["route indoacid:id:/company"]);
  });

  it("treats a container with a hidden target as not found", async () => {
    routes = {
      "indoacid:en:/company": { doc: { redirectTo: { type: "reference" } } },
    };
    await expect(open("indoacid", ["company"])).rejects.toMatchObject(
      NOT_FOUND,
    );
  });

  it("keeps a live page that has no sections yet", async () => {
    routes = {
      "indoacid:en:/empty": { doc: { redirectTo: { type: "internal" } } },
    };
    await expect(open("indoacid", ["empty"])).resolves.toBeTruthy();
  });

  it("follows a redirect only when no document matches", async () => {
    redirects = {
      "indoacid:en:/old": "/new",
      "indoacid:en:/live": "/elsewhere",
    };
    routes = { "indoacid:en:/live": {} };
    await expect(open("indoacid", ["live"])).resolves.toBeTruthy();
    expect(reads.filter((read) => !read.startsWith("layout"))).toEqual([
      "route indoacid:en:/live",
    ]);
    await expect(open("indoacid", ["old"])).rejects.toMatchObject(
      digest(";/en/new;308"),
    );
    await expect(open("likutelaga", ["old"])).rejects.toMatchObject(NOT_FOUND);
  });

  it("is not found, without a read, for a path the CMS rejects", async () => {
    await expect(open("indoacid", ["a".repeat(600)])).rejects.toMatchObject(
      NOT_FOUND,
    );
    expect(reads).toEqual([]);
    routes = { "indoacid:en:/a/b": {} };
    await expect(open("indoacid", ["a", "", "b"])).resolves.toBeTruthy();
  });

  it("is not found for an unknown locale", async () => {
    await expect(open("indoacid", undefined, "xx")).rejects.toMatchObject(
      NOT_FOUND,
    );
  });

  it("hides a template block out of context, warning only in draft", async () => {
    routes = {
      "indoacid:en:/": {
        layout: [section("productOverview"), section("heroCarousel")],
      },
    };
    expect(await blocksOf(await open("indoacid"))).toEqual([
      ["heroCarousel", "indoacid"],
    ]);
    draft.isEnabled = true;
    vi.stubEnv("PREVIEW_SECRET", "secret");
    expect(await blocksOf(await open("indoacid"))).toEqual([
      [
        'Preview only · "Product overview" shows on product pages only. Visitors won\'t see anything here. This box appears in preview, never on the live site.',
        null,
      ],
      ["heroCarousel", "indoacid"],
    ]);
  });

  it("renders a template block when its record is in context", async () => {
    routes = {
      "indoacid:en:/career/x": {
        kind: "product",
        recordType: "product",
        layout: [section("productOverview")],
      },
    };
    const ui = await open("indoacid", ["career", "x"]);
    expect(await blocksOf(ui)).toEqual([["productOverview", "indoacid"]]);
  });
});

describe("unprefixed legacy paths", () => {
  it("answers 301 to the English redirect", async () => {
    redirects = { "indoacid:en:/about.php": "/about" };
    const response = await handleLegacy({
      tenant: "indoacid",
      segments: ["about.php"],
    });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/en/about");
  });

  it("answers 404 when there is no redirect", async () => {
    const response = await handleLegacy({
      tenant: "indoacid",
      segments: ["nope"],
    });
    expect(response.status).toBe(404);
    expect(reads).toEqual(["redirect indoacid:en:/nope"]);
  });
});

describe("query twin route", () => {
  it("takes ?q= out of the cached route and is never cached", async () => {
    const response = proxy(
      new NextRequest("http://internal.invalid/en/publication?q=acid", {
        headers: { host: "indoacid.localhost:3001" },
      }),
    );
    expect(
      new URL(response.headers.get("x-middleware-rewrite")!).pathname,
    ).toBe("/query/indoacid/en/publication");
    expect(twin.dynamic).toBe("force-dynamic");
    expect("generateStaticParams" in twin).toBe(false);
  });

  it("uses the same resolver and renderer", async () => {
    routes = {
      "indoacid:en:/publication": { layout: [section("heroCarousel")] },
    };
    const ui = await twin.default({
      params: Promise.resolve({
        tenant: "indoacid",
        locale: "en",
        segments: ["publication"],
      }),
      searchParams: Promise.resolve({ q: "acid" }),
    });
    expect(await blocksOf(ui)).toEqual([["heroCarousel", "indoacid"]]);
  });
});
