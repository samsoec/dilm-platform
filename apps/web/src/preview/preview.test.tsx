import { render, within } from "@testing-library/react";
import { signPreviewToken } from "@dilm/runtime-config/preview";
import { SITE_PREVIEW_HEADER } from "@dilm/shared-types";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as route from "@/app/[tenant]/[locale]/[[...segments]]/page";
import { GET as sitemap } from "@/app/[tenant]/sitemap.xml/route";
import { GET as enter } from "@/app/api/preview/route";
import { GET as exit } from "@/app/api/preview/exit/route";
import { GET as switchSite } from "@/app/api/preview/switch/route";
import { proxy } from "@/proxy";

const draft = vi.hoisted(() => ({
  isEnabled: false,
  enable() {
    this.isEnabled = true;
  },
  disable() {
    this.isEnabled = false;
  },
}));

vi.mock("next/headers", () => ({ draftMode: async () => draft }));
vi.mock("next/cache", () => ({
  unstable_cache: (read: () => unknown) => read,
}));

const secret = "preview-secret";
let kind = "page";
let layout: object[] = [];
let requests: { url: URL; token: string | null }[] = [];

async function cms(input: string | URL, init?: RequestInit) {
  const url = new URL(String(input));
  const endpoint = url.pathname.split("/").pop();
  const token = new Headers(init?.headers).get(SITE_PREVIEW_HEADER);
  requests.push({ url, token });
  const scope = {
    tenant: url.searchParams.get("tenant"),
    locale: url.searchParams.get("locale"),
  };
  if (endpoint === "sitemap") {
    return Response.json({ data: { ...scope, entries: [] } });
  }
  if (endpoint !== "route") return Response.json({}, { status: 404 });
  const isDraft = url.searchParams.has("draft");
  return Response.json({
    data: {
      ...scope,
      path: url.searchParams.get("path"),
      kind,
      doc: { id: 1, title: isDraft ? "Draft title" : "Live title" },
      layout: isDraft ? layout : [{ id: "live", blockType: "heroCarousel" }],
      context: {
        recordType: null,
        links: {},
        breadcrumbs: [],
        redirectTo: null,
        companies: {},
        currentCompanyId: null,
        ...(isDraft ? { alternates: { en: "/about", id: "/tentang" } } : {}),
      },
      tags: [],
    },
  });
}

const get = (
  handler: (request: Request) => Promise<Response>,
  query: Record<string, string>,
  headers: Record<string, string> = {},
) =>
  handler(
    new Request(
      `http://internal.invalid/api/preview?${new URLSearchParams(query)}`,
      { headers },
    ),
  );

const params = () =>
  Promise.resolve({
    tenant: "indoacid",
    locale: "en",
    segments: ["about"],
  });

async function show() {
  return render(await route.default({ params: params() }));
}

function hrefs(container: HTMLElement, label: string) {
  const nav = within(container).queryByRole("navigation", { name: label });
  return nav
    ? [...nav.querySelectorAll("a")].map(
        (link) => new URL(link.getAttribute("href")!, "http://site.invalid"),
      )
    : [];
}

beforeEach(() => {
  draft.isEnabled = false;
  kind = "page";
  layout = [{ id: "draft", blockType: "heroCarousel" }];
  requests = [];
  vi.stubEnv("CMS_URL", "https://cms.example");
  vi.stubEnv("PREVIEW_SECRET", secret);
  vi.stubEnv("SITE_STAGE", "production");
  vi.stubGlobal("fetch", vi.fn(cms));
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/preview", () => {
  const path = "/en/about";

  it("enables draft mode and redirects with a cache-busting parameter", async () => {
    const token = signPreviewToken(path, secret);
    const response = await get(enter, { token, path, q: "sample" });
    expect(draft.isEnabled).toBe(true);
    expect(response.status).toBe(307);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("location")).toMatch(
      /^\/en\/about\?preview=[a-z0-9]+&q=sample$/,
    );
  });

  it.each([
    ["no token", "", path],
    ["a forged token", signPreviewToken(path, "other"), path],
    ["another path's token", signPreviewToken("/en/other", secret), path],
    ["an expired token", signPreviewToken(path, secret, 0), path],
    [
      "a path outside the site",
      signPreviewToken("//evil.example", secret),
      "//evil.example",
    ],
    [
      "a backslash path",
      signPreviewToken("/en/..\\..\\\\evil.example", secret),
      "/en/..\\..\\\\evil.example",
    ],
  ])("rejects %s", async (_name, token, target) => {
    const response = await get(enter, { token, path: target });
    expect(response.status).toBe(401);
    expect(response.headers.get("location")).toBeNull();
    expect(draft.isEnabled).toBe(false);
  });

  it("rejects everything when no secret is configured", async () => {
    vi.stubEnv("PREVIEW_SECRET", "");
    vi.stubEnv("RUNTIME_CONFIG_SOURCE", "env");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const token = signPreviewToken(path, secret);
    expect((await get(enter, { token, path })).status).toBe(401);
  });

  it("leaves draft mode on exit", async () => {
    draft.isEnabled = true;
    const response = await get(exit, { path });
    expect(draft.isEnabled).toBe(false);
    expect(response.headers.get("location")).toBe(path);
  });

  it("switches shared content to another site with a fresh token", async () => {
    kind = "shared-page";
    const host = {
      host: "indoacid.localhost:3001",
      "x-dilm-tenant": "indoacid",
    };
    const query = { site: "likutelaga", path };
    expect((await get(switchSite, query, host)).status).toBe(403);
    draft.isEnabled = true;
    const response = await get(switchSite, query, host);
    const location = new URL(response.headers.get("location")!);
    expect(location.origin).toBe("http://likutelaga.localhost:3001");
    expect(
      (await get(enter, Object.fromEntries(location.searchParams))).status,
    ).toBe(307);
    kind = "page";
    expect((await get(switchSite, query, host)).status).toBe(404);
  });
});

describe("draft rendering", () => {
  it("shows the draft only in draft mode and keeps visitors published", async () => {
    const live = await show();
    expect(live.container.textContent).toBe("heroCarousel");
    expect(requests.some(({ url }) => url.searchParams.has("draft"))).toBe(
      false,
    );
    live.unmount();

    draft.isEnabled = true;
    const preview = await show();
    expect(preview.container.textContent).toContain("DRAFT PREVIEW");
    expect(preview.container.textContent).toContain("Draft title");
    expect(preview.container.querySelector("main")!.textContent).toBe(
      "heroCarousel",
    );
    const read = requests.find(({ url }) => url.searchParams.has("draft"))!;
    expect(read.token).toBeTruthy();
    preview.unmount();

    draft.isEnabled = false;
    const after = await show();
    expect(after.container.textContent).toBe("heroCarousel");
  });

  it("marks draft pages noindex", async () => {
    const live = await route.generateMetadata({ params: params() });
    expect(live.robots).toMatchObject({ index: true });
    draft.isEnabled = true;
    const preview = await route.generateMetadata({ params: params() });
    expect(preview.robots).toMatchObject({ index: false, follow: false });
  });

  it("keeps the preview parameter on the language links", async () => {
    draft.isEnabled = true;
    const { container } = await show();
    const links = hrefs(container, "Preview language");
    expect(links.map((url) => url.pathname)).toEqual([
      "/en/about",
      "/id/tentang",
    ]);
    expect(links.every((url) => url.searchParams.has("preview"))).toBe(true);
    expect(hrefs(container, "Preview site")).toEqual([]);
    expect(hrefs(container, "Listing state")).toEqual([]);
  });

  it.each(["shared-page", "product", "solution"])(
    "offers all three sites for a %s",
    async (shared) => {
      draft.isEnabled = true;
      kind = shared;
      const { container } = await show();
      const links = hrefs(container, "Preview site");
      expect(links).toHaveLength(3);
      expect(
        links.filter((url) => url.pathname === "/api/preview/switch"),
      ).toHaveLength(2);
    },
  );

  it("switches listing states through ?q=", async () => {
    draft.isEnabled = true;
    layout = [{ id: "list", blockType: "postListing" }];
    const ui = await route.default({ params: params() });
    const bar = (ui.props as { children: React.ReactElement[] }).children[0]!;
    const { container } = render(bar);
    const links = hrefs(container, "Listing state");
    expect(links.map((url) => url.searchParams.get("q"))).toEqual([
      null,
      "sample",
      "no-match",
    ]);
    expect(links.every((url) => url.searchParams.has("preview"))).toBe(true);
  });

  it("never asks the CMS for drafts when building the sitemap", async () => {
    draft.isEnabled = true;
    await sitemap(new Request("http://site.invalid/sitemap.xml"), {
      params: Promise.resolve({ tenant: "indoacid" }),
    });
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.some(({ url }) => url.searchParams.has("draft"))).toBe(
      false,
    );
  });
});

describe("proxy in preview", () => {
  const call = (path: string, headers: Record<string, string> = {}) =>
    proxy(
      new NextRequest(`http://internal.invalid${path}`, {
        headers: { host: "indoacid.localhost:3001", ...headers },
      }),
    );

  it.each([
    ["the preview parameter", "/en/about?preview=abc", {}],
    ["the draft cookie", "/en/about", { cookie: "__prerender_bypass=x" }],
  ])("keeps a page with %s private", (_name, path, headers) => {
    const response = call(path, headers);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("leaves a visitor's page alone", () => {
    const response = call("/en/about");
    expect(response.headers.get("cache-control")).toBeNull();
    expect(response.headers.get("x-robots-tag")).toBeNull();
  });

  it.each(["/api/preview", "/api/preview/exit", "/api/preview/switch"])(
    "lets %s through with the tenant",
    (path) => {
      const response = call(path);
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-request-x-dilm-tenant")).toBe(
        "indoacid",
      );
    },
  );
});
