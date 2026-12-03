import { describe, expect, it } from "vitest";

import {
  DEMO_TENANT_COOKIE,
  demoEdgeEnabled,
  demoPublicBucketPolicy,
  demoStaticPathPatterns,
  demoUrl,
  demoViewerRequestCode,
  demoViewerResponseCode,
} from "./demoEdge";

type Value = { value: string };
type Request = {
  method: string;
  uri: string;
  querystring: Record<string, Value & { multiValue?: Value[] }>;
  headers: Record<string, Value>;
  cookies: Record<string, Value>;
};
type Answer = Request & {
  statusCode?: number;
  cookies: Record<string, Value & { attributes?: string }>;
};

function compile<T>(code: string) {
  return new Function(`${code}; return handler;`)() as (event: unknown) => T;
}

const onRequest = compile<Answer>(demoViewerRequestCode());
const onResponse = compile<{ headers: Record<string, Value> }>(
  demoViewerResponseCode(),
);

function request(overrides: Partial<Request> = {}): Request {
  return {
    method: "GET",
    uri: "/",
    querystring: {},
    headers: { host: { value: "d111.cloudfront.net" } },
    cookies: {},
    ...overrides,
  };
}

describe("demoViewerRequestCode", () => {
  it("enters a tenant by path: redirects without the prefix and remembers it", () => {
    const out = onRequest({
      request: request({
        uri: "/indoacid/en/about",
        querystring: { q: { value: "acid" }, page: { value: "2" } },
      }),
    });
    expect(out.statusCode).toBe(302);
    expect(out.headers.location).toEqual({ value: "/en/about?q=acid&page=2" });
    expect(out.cookies[DEMO_TENANT_COOKIE]?.value).toBe("indoacid");
  });

  it("redirects a bare tenant prefix to the site root", () => {
    const out = onRequest({ request: request({ uri: "/likutelaga" }) });
    expect(out.headers.location).toEqual({ value: "/" });
  });

  it("forwards the remembered tenant's host", () => {
    const out = onRequest({
      request: request({
        uri: "/en/about",
        cookies: { [DEMO_TENANT_COOKIE]: { value: "likutelaga" } },
      }),
    });
    expect(out.statusCode).toBeUndefined();
    expect(out.uri).toBe("/en/about");
    expect(out.headers["x-forwarded-host"]).toEqual({
      value: "likutelaga.com",
    });
  });

  it("falls back to the template tenant without a cookie or a known one", () => {
    const cases: Record<string, Value>[] = [
      {},
      { [DEMO_TENANT_COOKIE]: { value: "evil" } },
    ];
    for (const cookies of cases) {
      const out = onRequest({ request: request({ uri: "/en", cookies }) });
      expect(out.headers["x-forwarded-host"]).toEqual({
        value: "duniakimiautama.com",
      });
    }
  });

  it("strips the prefix of a POST instead of redirecting, so the CMS can name the tenant", () => {
    const out = onRequest({
      request: request({ method: "POST", uri: "/indoacid/api/revalidate" }),
    });
    expect(out.statusCode).toBeUndefined();
    expect(out.uri).toBe("/api/revalidate");
    expect(out.headers["x-forwarded-host"]).toEqual({
      value: "indonesianacidsindustry.com",
    });
  });

  it("ignores a forged forwarded host", () => {
    const out = onRequest({
      request: request({
        uri: "/en",
        headers: { "x-forwarded-host": { value: "evil.example" } },
      }),
    });
    expect(out.headers["x-forwarded-host"]?.value).toBe("duniakimiautama.com");
  });
});

describe("demoViewerResponseCode", () => {
  function locationOf(value: string | undefined) {
    const headers: Record<string, Value> = {};
    if (value !== undefined) headers.location = { value };
    return onResponse({
      context: { distributionDomainName: "d111.cloudfront.net" },
      response: { headers },
    }).headers;
  }

  it("maps a tenant-domain redirect back onto the demo host with its prefix", () => {
    expect(locationOf("https://likutelaga.com/en").location?.value).toBe(
      "https://d111.cloudfront.net/likutelaga/en",
    );
    expect(
      locationOf("https://www.duniakimiautama.com?x=1").location?.value,
    ).toBe("https://d111.cloudfront.net/duniakimia/?x=1");
    expect(
      locationOf("https://indonesianacidsindustry.com").location?.value,
    ).toBe("https://d111.cloudfront.net/indoacid");
  });

  it("leaves relative and foreign redirects alone", () => {
    expect(locationOf("/en").location?.value).toBe("/en");
    expect(locationOf("https://likutelaga.com.evil/x").location?.value).toBe(
      "https://likutelaga.com.evil/x",
    );
  });

  it("marks every answer noindex", () => {
    expect(locationOf(undefined)["x-robots-tag"]?.value).toBe(
      "noindex, nofollow",
    );
  });
});

describe("demoEdgeEnabled", () => {
  it("is off unless the flag is 1", () => {
    expect(demoEdgeEnabled("staging", undefined)).toBe(false);
    expect(demoEdgeEnabled("staging", "true")).toBe(false);
    expect(demoEdgeEnabled("staging", "1")).toBe(true);
  });

  it("refuses production", () => {
    expect(() => demoEdgeEnabled("production", "1")).toThrow(/production/);
  });
});

describe("demoUrl", () => {
  it("accepts a bare https origin", () => {
    expect(demoUrl(" https://d111.cloudfront.net/ ")).toBe(
      "https://d111.cloudfront.net",
    );
    expect(demoUrl("")).toBeUndefined();
  });

  it("rejects a path or plain http", () => {
    expect(() => demoUrl("https://d111.cloudfront.net/x")).toThrow();
    expect(() => demoUrl("http://d111.cloudfront.net")).toThrow();
  });
});

describe("demoStaticPathPatterns", () => {
  it("routes bucket prefixes to the bucket and drops static patterns that collide", () => {
    expect(
      demoStaticPathPatterns(
        ["_next/static/*", "favicon.ico", "media/*"],
        ["media/"],
      ),
    ).toEqual([
      { pathPattern: "media/*", origin: "publicBucket" },
      { pathPattern: "_next/static/*", origin: "webStatic" },
      { pathPattern: "favicon.ico", origin: "webStatic" },
    ]);
  });
});

describe("demoPublicBucketPolicy", () => {
  it("keeps TLS-only alone when there is no demo distribution", () => {
    expect(
      demoPublicBucketPolicy("aws", "b", undefined, ["media/"]).Statement,
    ).toHaveLength(1);
  });

  it("lets only the demo distribution read only the listed prefixes", () => {
    const statement = demoPublicBucketPolicy(
      "aws",
      "b",
      "arn:aws:cloudfront::1:distribution/X",
      ["media/", "web-static/"],
    ).Statement[1] as { Resource: string[]; Condition: unknown };
    expect(statement.Resource).toEqual([
      "arn:aws:s3:::b/media/*",
      "arn:aws:s3:::b/web-static/*",
    ]);
    expect(statement.Condition).toEqual({
      StringEquals: { "AWS:SourceArn": "arn:aws:cloudfront::1:distribution/X" },
    });
  });
});
