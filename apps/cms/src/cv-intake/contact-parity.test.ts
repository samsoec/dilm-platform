import { checkContactInquiry } from "@dilm/shared-types";
import { email, text, textarea } from "payload/shared";
import { describe, expect, it } from "vitest";

import { ContactSubmissions } from "../collections/ContactSubmissions";

const VALIDATORS = { text, email, textarea } as unknown as Record<
  string,
  (value: string, options: object) => unknown
>;
const req = {
  payload: { config: {}, collections: {} },
  t: (key: string) => key,
};

const base = {
  fullName: "Budi",
  company: "PT Maju",
  workEmail: "budi@maju.example",
  phone: "+62 811 000 111",
  message: "Hello",
};

function savable(fields: object): boolean {
  const values = fields as Record<string, string>;
  return ContactSubmissions.fields.every((field) => {
    if (!("name" in field) || !(field.name in values)) return true;
    return (
      VALIDATORS[field.type]!(values[field.name]!, { ...field, req }) === true
    );
  });
}

describe("website and CMS contact validation", () => {
  it.each([
    base,
    { ...base, fullName: "a".repeat(120), company: "c".repeat(160) },
    { ...base, message: `${"m".repeat(3997)}\r\n.` },
    { ...base, workEmail: `${"a".repeat(242)}@example.com` },
    { ...base, workEmail: "o'neil+quote@sub.maju.co.id" },
  ])("saves what the website accepts (%#)", (fields) => {
    const checked = checkContactInquiry({
      fields,
      locale: "en",
      consent: true,
      policyVersion: "2026-11",
    });
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(savable(checked.inquiry.fields)).toBe(true);
  });

  it("notices a value the CMS would refuse", () => {
    expect(savable({ ...base, message: "m".repeat(4001) })).toBe(false);
    expect(savable({ ...base, workEmail: "budi@maju" })).toBe(false);
  });
});
