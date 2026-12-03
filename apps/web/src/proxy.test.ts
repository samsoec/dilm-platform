import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { CAREER_APPLY_PATH, CAREER_PRESIGN_PATH } from "@dilm/shared-types";

import { config, proxy } from "./proxy";

function call(host: string, path = "/en/about") {
  return proxy(
    new NextRequest(`http://internal.invalid${path}`, { headers: { host } }),
  );
}

function rewriteOf(response: Response) {
  return new URL(response.headers.get("x-middleware-rewrite")!).pathname;
}

describe("proxy matcher", () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`);

  it("skips static assets", () => {
    for (const path of [
      "/maps/asean-australia.svg",
      "/_next/x",
      "/favicon.ico",
    ]) {
      expect(matcher.test(path), path).toBe(false);
    }
  });

  it("still matches pages that merely start like a skipped prefix", () => {
    for (const path of ["/maps", "/en/maps", "/maps-and-directions"]) {
      expect(matcher.test(path), path).toBe(true);
    }
  });
});

describe("proxy", () => {
  it("rewrites /robots.txt to the tenant robots route", () => {
    const response = call("likutelaga.localhost:3001", "/robots.txt");
    expect(response.headers.get("x-middleware-rewrite")).toContain(
      "/likutelaga/robots.txt",
    );
  });

  it("rewrites /sitemap.xml to the sitemap route of each host", () => {
    for (const tenant of ["indoacid", "likutelaga"]) {
      const response = call(`${tenant}.localhost:3001`, "/sitemap.xml");
      expect(rewriteOf(response)).toBe(`/${tenant}/sitemap.xml`);
    }
    expect(call("unknown.example", "/sitemap.xml").status).toBe(404);
  });

  it("rewrites the same path to a different internal route per tenant", () => {
    const a = call("indoacid.localhost:3001");
    const b = call("duniakimia.localhost:3001");
    const target = (r: Response) => r.headers.get("x-middleware-rewrite");
    expect(target(a)).toContain("/indoacid/en/about");
    expect(target(b)).toContain("/duniakimia/en/about");
    expect(target(a)).not.toBe(target(b));
  });

  it("ignores a client-supplied x-forwarded-host and uses only host", () => {
    const request = new NextRequest("http://internal.invalid/en/about", {
      headers: {
        host: "unknown.example",
        "x-forwarded-host": "indoacid.localhost:3001",
      },
    });
    expect(proxy(request).status).toBe(404);
  });

  it("answers an unknown host with a plain 404", async () => {
    const response = call("unknown.example");
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(await response.text()).toBe("Not Found");
  });

  it("survives a malformed TENANT_HOST_ALIASES value", async () => {
    vi.stubEnv(
      "TENANT_HOST_ALIASES",
      "typo.test=nobody,junk,=,ok.test=likutelaga",
    );
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const known = call("indoacid.localhost:3001");
    expect(known.headers.get("x-middleware-rewrite")).toContain(
      "/indoacid/en/about",
    );
    expect(call("ok.test").headers.get("x-middleware-rewrite")).toContain(
      "/likutelaga/en/about",
    );
    expect(call("typo.test").status).toBe(404);
    expect(call("unknown.example").status).toBe(404);
    error.mockRestore();
    vi.unstubAllEnvs();
  });

  it("lets only the exact revalidate path through, on a known host", () => {
    const through = call("indoacid.localhost:3001", "/api/revalidate");
    expect(through.status).toBe(200);
    expect(through.headers.get("x-middleware-next")).toBe("1");
    expect(through.headers.get("x-middleware-rewrite")).toBeNull();
    expect(call("unknown.example", "/api/revalidate").status).toBe(404);
    expect(call("indoacid.localhost:3001", "/api/revalidate/x").status).toBe(
      404,
    );
    expect(call("indoacid.localhost:3001", "/api/other").status).toBe(404);
  });

  it("lets the public form paths through, on a known host only", () => {
    for (const path of [CAREER_PRESIGN_PATH, CAREER_APPLY_PATH]) {
      const through = call("indoacid.localhost:3001", path);
      expect(through.headers.get("x-middleware-next")).toBe("1");
      expect(through.headers.get("x-middleware-rewrite")).toBeNull();
      expect(call("unknown.example", path).status).toBe(404);
    }
  });

  it("redirects bare / to the default locale", () => {
    const response = call("indoacid.localhost:3001", "/");
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location")!).pathname).toBe("/en");
  });

  it("serves a bare locale root", () => {
    const response = call("indoacid.localhost:3001", "/id");
    expect(response.headers.get("x-middleware-rewrite")).toContain(
      "/indoacid/id",
    );
  });

  it("hands a path without a supported locale to the legacy lookup", () => {
    for (const path of [
      "/about",
      "/english/about",
      "/zh/about",
      "/query/likutelaga/en",
      "/likutelaga/en",
    ]) {
      expect(rewriteOf(call("indoacid.localhost:3001", path))).toBe(
        `/legacy/indoacid${path}`,
      );
    }
  });

  it("answers a write to an unprefixed path with a plain 404", () => {
    const request = new NextRequest("http://internal.invalid/about", {
      method: "POST",
      headers: { host: "indoacid.localhost:3001" },
    });
    expect(proxy(request).status).toBe(404);
  });

  it("sends q and page requests to the uncached twin route", () => {
    for (const search of ["?q=acid", "?q=", "?page=2"]) {
      expect(
        rewriteOf(call("indoacid.localhost:3001", `/en/publication${search}`)),
      ).toBe("/query/indoacid/en/publication");
    }
    expect(
      rewriteOf(call("indoacid.localhost:3001", "/en/publication?utm=1")),
    ).toBe("/indoacid/en/publication");
  });
});

describe("proxy forwarded headers", () => {
  it("forwards tenant and locale as request headers", () => {
    const response = call("indoacid.localhost:3001", "/id/about");
    expect(response.headers.get("x-middleware-request-x-dilm-tenant")).toBe(
      "indoacid",
    );
    expect(response.headers.get("x-middleware-request-x-dilm-locale")).toBe(
      "id",
    );
  });
});

describe("saved fixture images", () => {
  const path = "/media/seed-duniakimia-hero-career.jpg";

  it("leaves them to the public folder in fixture mode", () => {
    vi.stubEnv("CONTENT_TRANSPORT", "fixture");
    const response = call("duniakimia.localhost", path);
    vi.unstubAllEnvs();

    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("treats the same path as a legacy address otherwise", () => {
    expect(rewriteOf(call("duniakimia.localhost", path))).toContain("legacy");
  });
});

describe("proxy security headers", () => {
  it("sets them on the redirect and the 404", () => {
    for (const res of [
      call("indoacid.localhost:3001", "/"),
      call("unknown.invalid"),
    ]) {
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
      expect(res.headers.get("content-security-policy")).toContain(
        "frame-ancestors 'none'",
      );
    }
  });
});
