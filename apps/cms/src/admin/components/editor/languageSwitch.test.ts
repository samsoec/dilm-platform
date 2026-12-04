import { describe, expect, it, vi } from "vitest";

import { consentMissingMessage } from "../../../blocks/consentForm";
import {
  createdUrl,
  draftSaveAction,
  saveDraftDocument,
  isStructureRefusal,
  needsIndonesian,
  refusalMessageOf,
  withLocale,
} from "./languageSwitch";

const missingId = {
  path: "layout.0.form.consentText",
  label: "layout.0.form.consentText",
  message: consentMissingMessage(["id"]),
};

describe("the missing-translation action", () => {
  it("offers Indonesian when the consent text lacks it", () => {
    expect(needsIndonesian([missingId], "en")).toBe(true);
  });

  it("does not offer it in Indonesian or for other problems", () => {
    expect(needsIndonesian([missingId], "id")).toBe(false);
    expect(
      needsIndonesian(
        [{ path: "slug", label: "Slug", message: "Required" }],
        "en",
      ),
    ).toBe(false);
    expect(
      needsIndonesian(
        [{ ...missingId, message: consentMissingMessage(["en"]) }],
        "id",
      ),
    ).toBe(false);
  });
});

describe("the refused structure save", () => {
  const message =
    "Rows can only be added, removed or reordered in English (layout). Switch the content language to EN. If English was just changed, reload the page to continue.";

  it("finds the refusal in a Payload error body", () => {
    expect(isStructureRefusal(message)).toBe(true);
    expect(
      refusalMessageOf({ errors: [{ message: "Other" }, { message }] }),
    ).toBe(message);
  });

  it("ignores other errors", () => {
    expect(refusalMessageOf({ errors: [{ message: "Nope" }] })).toBeUndefined();
    expect(refusalMessageOf(null)).toBeUndefined();
  });
});

describe("urls", () => {
  it("moves a document url to another locale", () => {
    expect(
      withLocale("http://x/admin/collections/pages/3?locale=en&a=1", "id"),
    ).toBe("/admin/collections/pages/3?locale=id&a=1");
  });

  it("asks for a draft save once", () => {
    expect(draftSaveAction("/api/pages/3?depth=0")).toBe(
      "/api/pages/3?depth=0&draft=true",
    );
    expect(draftSaveAction("/api/pages/3?draft=true")).toBe(
      "/api/pages/3?draft=true",
    );
  });
});

describe("saving a brand-new document as a draft", () => {
  it("creates once through a plain POST and returns the new id", async () => {
    const submit = vi.fn();
    const fetchMock = vi.fn(async () =>
      Response.json({ doc: { id: 42 } }, { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const saved = await saveDraftDocument({
      id: undefined,
      action: "/api/pages?locale=en&depth=0",
      getData: () => ({ title: "Typed" }),
      submit,
    });
    vi.unstubAllGlobals();
    expect(saved).toEqual({ ok: true, createdId: 42 });
    expect(submit).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("/api/pages?locale=en&depth=0&draft=true");
    expect(JSON.parse(init.body as string)).toEqual({
      title: "Typed",
      _status: "draft",
    });
  });

  it("reports a failed create", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 400 })),
    );
    const saved = await saveDraftDocument({
      id: undefined,
      action: "/api/pages",
      getData: () => ({}),
      submit: vi.fn(),
    });
    vi.unstubAllGlobals();
    expect(saved).toEqual({ ok: false });
  });

  it("goes through the form submit for an existing document", async () => {
    const submit = vi.fn(async () => ({ res: { ok: true } }));
    const saved = await saveDraftDocument({
      id: 7,
      action: "/api/pages/7?locale=en",
      getData: () => ({}),
      submit,
    });
    expect(saved).toEqual({ ok: true });
    expect(submit).toHaveBeenCalledOnce();
  });

  it("points the language switch at the new document, not /create", () => {
    expect(
      createdUrl("http://x/admin/collections/pages/create?locale=id", 42),
    ).toBe("/admin/collections/pages/42?locale=id");
    expect(createdUrl("/admin/collections/pages/5?locale=id", 42)).toBe(
      "/admin/collections/pages/5?locale=id",
    );
  });
});
