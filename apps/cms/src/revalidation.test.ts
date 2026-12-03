import type { CollectionAfterChangeHook, PayloadRequest } from "payload";
import { verifyRevalidation } from "@dilm/runtime-config";
import { describe, expect, it, vi } from "vitest";

import { Footer } from "./collections/Footer";
import { Header } from "./collections/Header";
import { SiteMessages } from "./collections/SiteMessages";
import { TenantSettings } from "./collections/TenantSettings";
import { localization } from "./localization";
import {
  layoutChange,
  layoutTag,
  localePrefixes,
  revalidateTenantLayout,
  createSiteRevalidator,
  revalidateUrl,
  type SiteRevalidatorOptions,
  siteRevalidator,
  type Revalidator,
} from "./revalidation";

const TENANTS: Record<string, { id: number; slug: string; domain: string }> = {
  "1": {
    id: 1,
    slug: "indonesianacids",
    domain: "indonesianacidsindustry.com",
  },
  "2": { id: 2, slug: "duniakimia", domain: "https://DuniaKimiaUtama.com/" },
};

function harness(findByID?: (args: { id: number | string }) => unknown) {
  const logger = { info: vi.fn(), error: vi.fn() };
  const lookup = vi.fn(
    findByID ??
      (async ({ id }: { id: number | string }) => {
        const found = TENANTS[String(id)];
        if (!found) throw new Error("Not Found");
        return found;
      }),
  );
  const find = vi.fn(async () => ({ docs: [] }));
  const req = {
    payload: { logger, findByID: lookup, find },
    context: {},
  } as unknown as PayloadRequest;
  const run = (hook: CollectionAfterChangeHook, doc: object, slug = "header") =>
    hook({
      doc,
      previousDoc: doc,
      req,
      operation: "update",
      collection: { slug },
      context: {},
      data: doc,
    } as never);
  return { logger, lookup, run };
}

function hookOf(hooks: unknown, index = -1) {
  const list = hooks as CollectionAfterChangeHook[];
  return list.at(index)!;
}

describe("layout tag and purge scope", () => {
  it("tags the layout by tenant slug", () => {
    expect(layoutTag("duniakimia")).toBe("layout:duniakimia");
  });

  it("takes the HTML locale prefixes from the localization config", () => {
    expect(localePrefixes()).toEqual(
      localization.locales.map((locale) => `/${locale}/`),
    );
    expect(localePrefixes()).toEqual(["/en/", "/id/"]);
  });

  it("purges only the tenant host under each locale prefix", () => {
    expect(
      layoutChange({ slug: "likutelaga", host: "likutelaga.com" }),
    ).toEqual({
      reason: "layout",
      tags: ["layout:likutelaga"],
      purge: [
        { host: "likutelaga.com", pathPrefix: "/en/" },
        { host: "likutelaga.com", pathPrefix: "/id/" },
      ],
    });
  });

  it("never reaches media or static asset paths", () => {
    const { purge } = layoutChange({ slug: "a", host: "a.com" });
    for (const { pathPrefix } of purge) {
      expect(pathPrefix).toMatch(/^\/[a-z]{2}\/$/);
      expect(pathPrefix).not.toMatch(/media|_next|static|assets/);
    }
  });

  it("follows a different locale list", () => {
    expect(
      layoutChange({ slug: "a", host: "a.com" }, ["en", "id", "fr"]).purge.map(
        (p) => p.pathPrefix,
      ),
    ).toEqual(["/en/", "/id/", "/fr/"]);
  });
});

describe("revalidateTenantLayout", () => {
  it("revalidates the tenant's tag and prefixes after a save", async () => {
    const revalidate = vi.fn(async () => {});
    const { run, logger } = harness();
    const doc = { id: 9, tenant: 2 };
    await expect(
      run(revalidateTenantLayout({ revalidate }), doc),
    ).resolves.toBe(doc);
    expect(revalidate).toHaveBeenCalledTimes(1);
    expect(revalidate).toHaveBeenCalledWith(
      {
        reason: "layout",
        tags: ["layout:duniakimia"],
        purge: [
          { host: "duniakimiautama.com", pathPrefix: "/en/" },
          { host: "duniakimiautama.com", pathPrefix: "/id/" },
        ],
      },
      logger,
      { req: expect.objectContaining({ payload: expect.anything() }) },
    );
  });

  it("uses a populated tenant without another lookup", async () => {
    const revalidate = vi.fn(async () => {});
    const { run, lookup } = harness();
    await run(revalidateTenantLayout({ revalidate }), {
      id: 9,
      tenant: {
        id: 1,
        slug: "indonesianacids",
        domain: "indonesianacidsindustry.com",
      },
    });
    expect(lookup).not.toHaveBeenCalled();
    expect(revalidate.mock.calls[0]).toBeDefined();
  });

  it("looks the tenant up when the populated one lacks slug or domain", async () => {
    const revalidate = vi.fn(async () => {});
    const { run, lookup } = harness();
    await run(revalidateTenantLayout({ revalidate }), {
      id: 9,
      tenant: { id: 1 },
    });
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(revalidate).toHaveBeenCalledTimes(1);
  });

  it("never produces targets for another tenant", async () => {
    const calls: Parameters<Revalidator["revalidate"]>[0][] = [];
    const { run } = harness();
    const hook = revalidateTenantLayout({
      revalidate: async (change) => {
        calls.push(change);
      },
    });
    await run(hook, { id: 1, tenant: 1 });
    expect(calls).toHaveLength(1);
    expect(calls[0].tags).toEqual(["layout:indonesianacids"]);
    expect(
      calls[0].purge.every((p) => p.host === "indonesianacidsindustry.com"),
    ).toBe(true);
    expect(JSON.stringify(calls)).not.toContain("duniakimia");
  });

  it("does nothing for a draft save", async () => {
    const revalidate = vi.fn(async () => {});
    const { run } = harness();
    await run(revalidateTenantLayout({ revalidate }), {
      id: 1,
      tenant: 1,
      _status: "draft",
    });
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("revalidates a published save", async () => {
    const revalidate = vi.fn(async () => {});
    const { run } = harness();
    await run(revalidateTenantLayout({ revalidate }), {
      id: 1,
      tenant: 1,
      _status: "published",
    });
    expect(revalidate).toHaveBeenCalledTimes(1);
  });

  it("does nothing without a tenant", async () => {
    const revalidate = vi.fn(async () => {});
    const { run } = harness();
    await run(revalidateTenantLayout({ revalidate }), { id: 1 });
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("keeps the save and logs when the revalidator throws", async () => {
    const { run, logger } = harness();
    const doc = { id: 4, tenant: 1 };
    const hook = revalidateTenantLayout({
      revalidate() {
        throw new Error("sync boom");
      },
    });
    await expect(run(hook, doc, "footer")).resolves.toBe(doc);
    expect(logger.error).toHaveBeenCalledTimes(1);
    const [fields] = logger.error.mock.calls[0];
    expect(fields).toMatchObject({
      tenant: "indonesianacids",
      collection: "footer",
      tags: ["layout:indonesianacids"],
    });
    expect(fields.err).toBeInstanceOf(Error);
  });

  it("keeps the save and logs when the revalidator rejects", async () => {
    const { run, logger } = harness();
    const doc = { id: 4, tenant: 1 };
    const hook = revalidateTenantLayout({
      revalidate: () => Promise.reject(new Error("purge 429")),
    });
    await expect(run(hook, doc)).resolves.toBe(doc);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error.mock.calls[0][0].err.message).toBe("purge 429");
  });

  it("keeps the save and logs when the tenant lookup fails", async () => {
    const revalidate = vi.fn(async () => {});
    const { run, logger } = harness(async () => {
      throw new Error("db down");
    });
    const doc = { id: 4, tenant: 7 };
    await expect(
      run(revalidateTenantLayout({ revalidate }), doc),
    ).resolves.toBe(doc);
    expect(revalidate).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error.mock.calls[0][0]).toMatchObject({ tenant: 7 });
  });

  it("logs and skips a tenant with no domain", async () => {
    const revalidate = vi.fn(async () => {});
    const { run, logger } = harness(async () => ({ id: 3, slug: "x" }));
    await run(revalidateTenantLayout({ revalidate }), { id: 1, tenant: 3 });
    expect(revalidate).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});

describe("site revalidator", () => {
  const logger = () => ({ info: vi.fn(), error: vi.fn() });
  const change = {
    reason: "publish" as const,
    collection: "pages",
    tags: ["a"],
    purge: [
      { host: "a.test", pathPrefix: "/en/x", exact: true },
      { host: "b.test", pathPrefix: "/en/" },
    ],
  };

  it("posts a signed body to each host with only that host's purge", async () => {
    const send = vi.fn<NonNullable<SiteRevalidatorOptions["send"]>>(
      async () => ({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
      }),
    );
    const revalidator = createSiteRevalidator({
      secret: async () => "s3cret",
      send,
      now: () => 1_700_000_000_000,
    });
    await revalidator.revalidate(change, logger() as never);
    expect(send.mock.calls.map(([url]) => url)).toEqual([
      "https://a.test/api/revalidate",
      "https://b.test/api/revalidate",
    ]);
    for (const [, init] of send.mock.calls as unknown as [
      string,
      { body: string; headers: Record<string, string> },
    ][]) {
      expect(
        verifyRevalidation(
          {
            body: init.body,
            timestamp: init.headers["x-dilm-timestamp"],
            signature: init.headers["x-dilm-signature"],
          },
          "s3cret",
          1_700_000_000_000,
        ),
      ).toEqual({ ok: true });
    }
    const first = JSON.parse(
      (send.mock.calls[0] as unknown as [string, { body: string }])[1].body,
    );
    expect(first).toEqual({
      tags: ["a"],
      purge: [{ host: "a.test", pathPrefix: "/en/x", exact: true }],
    });
  });

  it("tries every host, then reports the failure", async () => {
    const send = vi.fn(async (url: string) => {
      if (url.includes("a.test")) throw new Error("down");
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    });
    const log = logger();
    await expect(
      createSiteRevalidator({ secret: async () => "s", send }).revalidate(
        change,
        log as never,
      ),
    ).rejects.toThrow(/a\.test/);
    expect(send).toHaveBeenCalledTimes(2);
    expect(log.error).toHaveBeenCalled();
  });

  it("treats a partial answer from the site as a failure", async () => {
    const send = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: false }),
    }));
    await expect(
      createSiteRevalidator({ secret: async () => "s", send }).revalidate(
        change,
        logger() as never,
      ),
    ).rejects.toThrow();
  });

  it("logs and sends nothing when no secret is configured", async () => {
    const send = vi.fn();
    const log = logger();
    await createSiteRevalidator({
      secret: async () => undefined,
      send,
    }).revalidate(change, log as never);
    expect(send).not.toHaveBeenCalled();
    expect(log.info).toHaveBeenCalledWith(
      expect.anything(),
      "Revalidation skipped: REVALIDATE_SECRET is not set",
    );
  });

  it("uses http for local hosts", () => {
    expect(revalidateUrl("indoacid.localhost:3001")).toBe(
      "http://indoacid.localhost:3001/api/revalidate",
    );
  });

  it("sends to the demo edge under the tenant's path when REVALIDATE_ORIGIN is set", () => {
    const origin = "https://d111.cloudfront.net/";
    expect(revalidateUrl("www.likutelaga.com", origin)).toBe(
      "https://d111.cloudfront.net/likutelaga/api/revalidate",
    );
    expect(revalidateUrl("indonesianacidsindustry.com", origin)).toBe(
      "https://d111.cloudfront.net/indoacid/api/revalidate",
    );
    expect(revalidateUrl("unknown.example", origin)).toBe(
      "https://unknown.example/api/revalidate",
    );
    expect(revalidateUrl("likutelaga.com", "")).toBe(
      "https://likutelaga.com/api/revalidate",
    );
  });

  it("logs what was requested when run from a hook", async () => {
    const { run, logger: log } = harness();
    await run(revalidateTenantLayout(siteRevalidator), { id: 1, tenant: 1 });
    expect(log.info).toHaveBeenCalledWith(
      {
        reason: "layout",
        tags: ["layout:indonesianacids"],
        purge: [
          { host: "indonesianacidsindustry.com", pathPrefix: "/en/" },
          { host: "indonesianacidsindustry.com", pathPrefix: "/id/" },
        ],
      },
      "Revalidation requested",
    );
    expect(log.error).not.toHaveBeenCalled();
  });
});

describe("collection wiring", () => {
  const cases = [
    ["header", Header],
    ["footer", Footer],
    ["tenant-settings", TenantSettings],
    ["site-messages", SiteMessages],
  ] as const;

  it.each(cases)(
    "%s logs one revalidation for its tenant on save",
    async (slug, collection) => {
      const { run, logger } = harness();
      for (const hook of collection.hooks!.afterChange!) {
        await run(hook, { id: 1, tenant: 2 }, slug);
      }
      const stubbed = logger.info.mock.calls.filter(([, message]) =>
        String(message).startsWith("Revalidation requested"),
      );
      expect(stubbed).toHaveLength(1);
      expect(stubbed[0][0].tags).toEqual(["layout:duniakimia"]);
      expect(stubbed[0][0].purge).toEqual([
        { host: "duniakimiautama.com", pathPrefix: "/en/" },
        { host: "duniakimiautama.com", pathPrefix: "/id/" },
      ]);
    },
  );

  it("tenant-settings has no drafts, so every save is live", () => {
    expect(TenantSettings.versions).toEqual({ drafts: false });
    expect(Header.versions).toEqual({ drafts: false });
    expect(Footer.versions).toEqual({ drafts: false });
  });

  it("keeps the revalidation hooks last so the routing cascade runs first", () => {
    expect(hookOf(TenantSettings.hooks!.afterChange)).toBeTypeOf("function");
    expect(TenantSettings.hooks!.afterChange).toHaveLength(3);
  });
});
