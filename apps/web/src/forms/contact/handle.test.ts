import { describe, expect, it, vi } from "vitest";

import {
  CONTACT_FIELD_LIMITS,
  CONTACT_SUBMIT_PATH,
  HONEYPOT_FIELD,
  parseQueueMessage,
} from "@dilm/shared-types";

import { parseAliases, resolveTenant } from "../../tenant/resolveTenant";
import { FORM_BODY_LIMIT_BYTES } from "../http";
import { handleContact, type ContactDeps } from "./handle";

const ID = "0b6a3c1e-8f0a-4c52-9d55-1f2c9f6f7a10";
const HOST = "indoacid.localhost:3001";

const fields = {
  fullName: "  Budi Santoso ",
  company: "PT Maju Jaya",
  workEmail: "budi@maju.example",
  phone: "+62 811 000 111",
  message: "Please quote sulfuric acid.\r\n\tTwo tonnes.",
};
const inquiry = {
  fields,
  locale: "id",
  consent: true,
  policyVersion: "2026-11",
};

function request(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`http://internal.invalid${CONTACT_SUBMIT_PATH}`, {
    method: "POST",
    headers: { host: HOST, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function deps() {
  return {
    tenant: (host: string | null) => resolveTenant(host, parseAliases("")),
    newId: () => ID,
    send: vi.fn<ContactDeps["send"]>(async () => {}),
    logError: vi.fn(),
  };
}

const withField = (name: string, value: unknown) => ({
  ...inquiry,
  fields: { ...fields, [name]: value },
});

describe("handleContact", () => {
  it("queues the contact message for the host's tenant", async () => {
    const d = deps();
    const response = await handleContact(
      request({
        ...inquiry,
        tenant: "likutelaga",
        submissionId: "chosen-by-visitor",
        fields: { ...fields, extra: "dropped" },
      }),
      d,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "received" });
    expect(d.send).toHaveBeenCalledTimes(1);
    const message = d.send.mock.calls[0]![0];
    expect(message).toEqual({
      kind: "contact",
      submissionId: ID,
      tenant: "indoacid",
      locale: "id",
      fields: {
        ...fields,
        fullName: "Budi Santoso",
      },
      consent: { policyVersion: "2026-11" },
    });
    expect(parseQueueMessage(JSON.stringify(message))).toEqual(message);
  });

  it("accepts every field at its limit within the body limit", async () => {
    const d = deps();
    const longest = {
      fullName: "\u0905".repeat(CONTACT_FIELD_LIMITS.fullName),
      company: "\u0905".repeat(CONTACT_FIELD_LIMITS.company),
      workEmail: `${"a".repeat(CONTACT_FIELD_LIMITS.workEmail - 11)}@example.id`,
      phone: "1".repeat(CONTACT_FIELD_LIMITS.phone),
      message: "\u0905".repeat(CONTACT_FIELD_LIMITS.message),
    };
    const body = JSON.stringify({ ...inquiry, fields: longest });
    expect(new TextEncoder().encode(body).length).toBeLessThan(
      FORM_BODY_LIMIT_BYTES,
    );
    expect((await handleContact(request(body), d)).status).toBe(200);
    expect(d.send.mock.calls[0]![0].fields).toEqual(longest);
  });

  it.each(Object.keys(CONTACT_FIELD_LIMITS))(
    "requires %s and caps its length",
    async (name) => {
      const limit =
        CONTACT_FIELD_LIMITS[name as keyof typeof CONTACT_FIELD_LIMITS];
      for (const [value, code] of [
        [" ", "required"],
        [42, "required"],
        ["a".repeat(limit + 1), "tooLong"],
      ] as const) {
        const d = deps();
        const response = await handleContact(
          request(withField(name, value)),
          d,
        );
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          status: "invalid",
          problems: { [name]: code },
        });
        expect(d.send).not.toHaveBeenCalled();
      }
    },
  );

  it.each([
    ["fullName", "Visit evil.com", "linkNotAllowed"],
    ["fullName", "Call 0800 now", "invalidCharacters"],
    ["fullName", "Budi\nBcc", "invalidCharacters"],
    ["company", "PT\u0000Maju", "invalidCharacters"],
    ["message", "Hello\u0000there", "invalidCharacters"],
    ["message", "Hello\u001bthere", "invalidCharacters"],
    ["message", "Hello\ud800there", "invalidCharacters"],
    ["company", "PT \uffff", "invalidCharacters"],
    ["workEmail", "budi@maju", "invalidEmail"],
    ["workEmail", "budi..s@maju.example", "invalidEmail"],
    ["workEmail", "a@b.example,c@d.example", "invalidEmail"],
    ["workEmail", "budi@maju.example1", "invalidEmail"],
    ["phone", "call me", "invalidPhone"],
  ])("rejects %s %j", async (name, value, code) => {
    const d = deps();
    const response = await handleContact(request(withField(name, value)), d);
    expect(await response.json()).toEqual({
      status: "invalid",
      problems: { [name]: code },
    });
    expect(d.send).not.toHaveBeenCalled();
  });

  it.each([
    ["an unticked box", { consent: false }, { consent: "consentRequired" }],
    ["a string consent", { consent: "true" }, { consent: "consentRequired" }],
    [
      "a missing consent",
      { consent: undefined },
      { consent: "consentRequired" },
    ],
    [
      "no policy version",
      { policyVersion: " " },
      { policyVersion: "required" },
    ],
    ["an unknown locale", { locale: "fr" }, { locale: "required" }],
  ])("rejects %s", async (_label, change, problems) => {
    const d = deps();
    const response = await handleContact(request({ ...inquiry, ...change }), d);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ status: "invalid", problems });
    expect(d.send).not.toHaveBeenCalled();
  });

  it("answers a filled honeypot as received and queues nothing", async () => {
    const d = deps();
    const response = await handleContact(
      request({ [HONEYPOT_FIELD]: "http://spam.example" }),
      d,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "received" });
    expect(d.send).not.toHaveBeenCalled();
  });

  it.each([
    ["an unknown host", inquiry, { host: "evil.example" }, 404],
    ["a form post", inquiry, { "content-type": "text/plain" }, 415],
    ["an oversized body", "x".repeat(FORM_BODY_LIMIT_BYTES + 1), {}, 413],
    ["broken JSON", "{", {}, 400],
  ])("refuses %s", async (_label, body, headers, status) => {
    const d = deps();
    const response = await handleContact(
      request(body, headers as Record<string, string>),
      d,
    );
    expect(response.status).toBe(status);
    expect(d.send).not.toHaveBeenCalled();
  });

  it("answers 503 and logs no submitted value when the queue refuses", async () => {
    const d = deps();
    d.send.mockRejectedValue(new Error("SQS answered 403."));
    const response = await handleContact(request(inquiry), d);
    expect(response.status).toBe(503);
    expect(d.logError).toHaveBeenCalledWith(
      "Contact inquiry could not be queued",
      { error: "SQS answered 403." },
    );
    const logged = JSON.stringify(d.logError.mock.calls);
    for (const value of Object.values(fields)) {
      expect(logged).not.toContain(value.trim());
    }
  });
});
