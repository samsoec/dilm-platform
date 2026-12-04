import { describe, expect, it } from "vitest";

import { consentMissingMessage } from "../../../blocks/consentForm";
import {
  draftSaveAction,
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
