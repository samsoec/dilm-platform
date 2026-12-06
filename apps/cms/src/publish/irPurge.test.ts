import { describe, expect, it, vi } from "vitest";

import { SITE_IR_DOCUMENTS_ENDPOINT, siteTag } from "@dilm/shared-types";

import { IrDocuments } from "../collections/IrDocuments";
import {
  captureLiveRow,
  irChange,
  irTransition,
  sitePurger,
  type LiveRow,
  purgeOnLiveChange,
  purgeRequest,
  SKIP_IR_PURGE,
} from "./irPurge";

const T0 = "2026-10-20T01:00:00.000Z";
const T1 = "2026-10-20T02:00:00.000Z";

const row = (overrides: Partial<LiveRow> = {}): LiveRow => ({
  id: 7,
  _status: "draft",
  deletedAt: null,
  updatedAt: T0,
  locale: "id",
  filename: "laporan-abc.pdf",
  tenant: 2,
  ...overrides,
});

describe("irTransition (Backend Spec §12.2)", () => {
  it("purges on publish, live edit, unpublish and trash", () => {
    expect(
      irTransition(row(), row({ _status: "published", updatedAt: T1 })),
    ).toBe("publish");
    expect(
      irTransition(
        row({ _status: "published" }),
        row({ _status: "published", updatedAt: T1 }),
      ),
    ).toBe("update");
    expect(
      irTransition(row({ _status: "published" }), row({ updatedAt: T1 })),
    ).toBe("unpublish");
    expect(
      irTransition(
        row({ _status: "published" }),
        row({ _status: "published", deletedAt: T1, updatedAt: T1 }),
      ),
    ).toBe("trash");
  });

  it("purges a document created as published", () => {
    expect(irTransition(undefined, row({ _status: "published" }))).toBe(
      "publish",
    );
  });

  it("never purges a draft save over a published document", () => {
    const published = row({ _status: "published" });
    expect(irTransition(published, { ...published })).toBeUndefined();
  });

  it("never purges draft-only saves, restores or creates", () => {
    expect(irTransition(row(), row({ updatedAt: T1 }))).toBeUndefined();
    expect(irTransition(undefined, row())).toBeUndefined();
    expect(
      irTransition(row({ deletedAt: T0 }), row({ updatedAt: T1 })),
    ).toBeUndefined();
  });

  it("ignores a document that no longer exists", () => {
    expect(irTransition(row(), null)).toBeUndefined();
  });
});

describe("purgeRequest", () => {
  it("covers both languages and both files when a live edit changes them", () => {
    expect(
      purgeRequest({
        transition: "update",
        before: row({
          _status: "published",
          locale: "id",
          filename: "old.pdf",
        }),
        after: row({ _status: "published", locale: "en", filename: "new.pdf" }),
        host: "duniakimiautama.com",
      }),
    ).toEqual({
      transition: "update",
      documentId: 7,
      tenant: 2,
      tenants: [2],
      locales: ["id", "en"],
      host: "duniakimiautama.com",
      paths: ["/id/investor", "/en/investor"],
      files: ["old.pdf", "new.pdf"],
    });
  });

  it("is scoped to one tenant and skips rows without one", () => {
    expect(
      purgeRequest({
        transition: "publish",
        before: undefined,
        after: row({ tenant: { id: 3 } }),
      })?.tenants,
    ).toEqual([3]);
    expect(
      purgeRequest({
        transition: "publish",
        before: undefined,
        after: row({ tenant: null }),
      }),
    ).toBeUndefined();
  });
});

function fakeReq(
  rows: (LiveRow | null)[],
  context: Record<string, unknown> = {},
) {
  const findOne = vi.fn();
  rows.forEach((value) => findOne.mockResolvedValueOnce(value));
  return {
    context,
    payload: {
      db: { findOne, updateOne: vi.fn().mockResolvedValue({}) },
      findByID: vi.fn().mockResolvedValue({ domain: "duniakimiautama.com" }),
      logger: { info: vi.fn(), error: vi.fn() },
    },
  };
}

async function save(
  before: LiveRow | null,
  after: LiveRow | null,
  purger = vi.fn().mockResolvedValue(undefined),
  context: Record<string, unknown> = {},
) {
  const req = fakeReq([before, after], context);
  const doc = { id: 7, title: "Laporan" };
  await captureLiveRow({
    data: {},
    operation: "update",
    originalDoc: doc,
    req,
  } as never);
  const result = await purgeOnLiveChange(purger)({
    doc,
    operation: "update",
    req,
  } as never);
  return { purger, req, result, doc };
}

describe("purge hooks", () => {
  it("purges once when a published document is unpublished", async () => {
    const { purger, req } = await save(
      row({ _status: "published" }),
      row({ updatedAt: T1 }),
    );
    expect(purger).toHaveBeenCalledTimes(1);
    expect(purger.mock.calls[0]![0]).toMatchObject({
      transition: "unpublish",
      host: "duniakimiautama.com",
      paths: ["/id/investor"],
    });
    expect(Object.keys(req.context)).toEqual([]);
  });

  it("records a successful purge on the live row and in the saved doc (FR-UI-64)", async () => {
    const { req, result } = await save(
      row(),
      row({ _status: "published", updatedAt: T1 }),
    );
    expect(req.payload.db.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "ir-documents",
        id: 7,
        data: { lastPurgeStatus: "ok", lastPurgeAt: expect.any(String) },
      }),
    );
    expect(result).toMatchObject({ lastPurgeStatus: "ok" });
  });

  it("does not touch the status when nothing went live", async () => {
    const published = row({ _status: "published" });
    const { req } = await save(published, { ...published });
    expect(req.payload.db.updateOne).not.toHaveBeenCalled();
  });

  it("does not purge when a draft is saved over a published document", async () => {
    const published = row({ _status: "published" });
    const { purger } = await save(published, { ...published });
    expect(purger).not.toHaveBeenCalled();
  });

  it("logs a failed purge and keeps the save", async () => {
    const failing = vi.fn().mockRejectedValue(new Error("Cloudflare 503"));
    const { req, result, doc } = await save(
      row(),
      row({ _status: "published", updatedAt: T1 }),
      failing,
    );
    expect(result).toMatchObject({ ...doc, lastPurgeStatus: "failed" });
    expect(req.payload.logger.error).toHaveBeenCalledTimes(1);
    expect(req.payload.db.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ lastPurgeStatus: "failed" }),
      }),
    );
  });

  it("skips system writes that ask not to purge", async () => {
    const { purger } = await save(
      row({ _status: "published" }),
      row({ _status: "published", updatedAt: T1 }),
      undefined,
      { [SKIP_IR_PURGE]: true },
    );
    expect(purger).not.toHaveBeenCalled();
  });

  it("is wired into IR documents", () => {
    expect(IrDocuments.hooks?.beforeChange).toContain(captureLiveRow);
    expect(IrDocuments.hooks?.afterChange).toHaveLength(1);
  });
});

describe("the site refresh", () => {
  const tenants = [
    { id: "2", slug: "duniakimia", host: "duniakimiautama.com" },
    { id: "3", slug: "likutelaga", host: "likutelaga.com" },
  ];

  it("refreshes the tag the site reads the endpoint under, for every tenant and language involved", () => {
    const request = purgeRequest({
      transition: "update",
      before: row({ _status: "published", locale: "id", tenant: 2 }),
      after: row({ _status: "published", locale: "en", tenant: 3 }),
    })!;
    const change = irChange(request, tenants);
    expect(change.tags.sort()).toEqual(
      [
        siteTag({ tenant: "duniakimia", locale: "id" }, "ir-documents"),
        siteTag({ tenant: "duniakimia", locale: "en" }, "ir-documents"),
        siteTag({ tenant: "likutelaga", locale: "id" }, "ir-documents"),
        siteTag({ tenant: "likutelaga", locale: "en" }, "ir-documents"),
      ].sort(),
    );
    expect(change.tags).toContain("site:duniakimia:id:ir-documents");
    expect(SITE_IR_DOCUMENTS_ENDPOINT).toBe("ir-documents");
    expect(change.purge.map((purge) => purge.host).sort()).toEqual([
      "duniakimiautama.com",
      "duniakimiautama.com",
      "likutelaga.com",
      "likutelaga.com",
    ]);
  });

  it("sends the change to the site revalidator", async () => {
    const revalidate = vi.fn().mockResolvedValue(undefined);
    const req = {
      payload: {
        find: vi.fn().mockResolvedValue({
          docs: [{ id: 2, slug: "duniakimia", domain: "duniakimiautama.com" }],
        }),
        logger: { info: vi.fn() },
      },
    };
    const request = purgeRequest({
      transition: "publish",
      before: undefined,
      after: row({ _status: "published", tenant: 2 }),
    })!;
    await sitePurger({ revalidate })(request, req.payload.logger, req as never);
    expect(revalidate.mock.calls[0]![0]).toMatchObject({
      tags: ["site:duniakimia:id:ir-documents"],
      reason: "publish",
    });
  });
});
