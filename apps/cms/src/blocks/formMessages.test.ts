import { tokenProblem } from "@dilm/shared-types";
import type { Field, GroupField } from "payload";
import { describe, expect, it } from "vitest";

import { contactInquiry } from "./contactInquiry";
import {
  FORM_MESSAGE_DEFAULTS,
  FORM_MESSAGE_NAMES,
  PERCENT_TOKEN,
  validateUploadingMessage,
} from "./formMessages";
import { jobDetail } from "./jobDetail";

const child = (fields: Field[], name: string) =>
  fields.find((field) => "name" in field && field.name === name) as GroupField;

describe.each([
  ["contactInquiry", contactInquiry],
  ["jobDetail", jobDetail],
])("%s form messages", (_, block) => {
  const messages = child(child(block.fields, "form").fields, "messages");
  const fields = messages.fields as {
    name: string;
    localized?: boolean;
    defaultValue: (args: { locale: string }) => string;
  }[];

  it("lists every message as a localized field", () => {
    expect(fields.map(({ name }) => name)).toEqual([
      "required",
      "invalidEmail",
      "invalidPhone",
      "consentRequired",
      "fileTypeNotAllowed",
      "fileTooLarge",
      "uploading",
      "sending",
    ]);
    expect(fields.every(({ localized }) => localized)).toBe(true);
  });

  it("defaults each message in the language being edited", () => {
    for (const locale of ["en", "id"] as const) {
      for (const field of fields) {
        expect(field.defaultValue({ locale }), field.name).toBe(
          FORM_MESSAGE_DEFAULTS[locale][
            field.name as (typeof FORM_MESSAGE_NAMES)[number]
          ],
        );
      }
    }
  });
});

describe("uploading message", () => {
  it("keeps the progress token in both defaults", () => {
    for (const defaults of Object.values(FORM_MESSAGE_DEFAULTS)) {
      expect(defaults.uploading).toContain(PERCENT_TOKEN);
    }
  });

  it("rejects wording that drops the token but allows an empty value", () => {
    expect(validateUploadingMessage("Uploading {percent}%")).toBe(true);
    expect(validateUploadingMessage("")).toBe(true);
    expect(validateUploadingMessage(null)).toBe(true);
    expect(validateUploadingMessage("Uploading")).toContain(PERCENT_TOKEN);
  });
});

describe.each([
  ["contactInquiry", false],
  ["jobDetail", true],
])("publishing a %s block", (blockType, inTemplate) => {
  const problem = (messages: Record<string, unknown>) =>
    tokenProblem([{ blockType, form: { messages } }], inTemplate);

  it("accepts the progress token in the uploading message", () => {
    for (const { uploading } of Object.values(FORM_MESSAGE_DEFAULTS)) {
      expect(problem({ uploading })).toBeUndefined();
    }
    expect(
      problem({ uploading: { en: "{percent}%", id: "{percent}%" } }),
    ).toBeUndefined();
  });

  it("rejects other tokens there and the progress token elsewhere", () => {
    expect(problem({ uploading: "{title} {percent}" })).toBeDefined();
    expect(problem({ sending: "Sending {percent}" })).toBeDefined();
  });
});
