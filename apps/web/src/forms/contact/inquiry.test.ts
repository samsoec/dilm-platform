import { describe, expect, it, vi } from "vitest";

import { CONTACT_SUBMIT_PATH } from "@dilm/shared-types";

import {
  checkInquiry,
  inquiryBody,
  inquiryErrors,
  sendInquiry,
  type InquiryRequest,
} from "./inquiry";

const request: InquiryRequest = {
  values: {
    fullName: "Budi Santoso",
    company: "PT Maju Jaya",
    workEmail: "budi@maju.example",
    phone: "+62 811 000 111",
    message: "Please quote.",
    consent: true,
    trap: "",
  },
  locale: "id",
  policyVersion: "2026-11",
};

const answer = (status: number, body: unknown) =>
  vi.fn(async () => Response.json(body, { status }));

describe("contact inquiry client", () => {
  it("builds the body the endpoint checks, with the trap only when filled", () => {
    expect(checkInquiry(request)).toEqual({});
    expect(inquiryBody(request)).not.toHaveProperty("homepage");
    expect(
      inquiryBody({ ...request, values: { ...request.values, trap: "x" } }),
    ).toHaveProperty("homepage", "x");
  });

  it("finds every problem the endpoint would", () => {
    const problems = checkInquiry({
      ...request,
      values: {
        ...request.values,
        fullName: "",
        workEmail: "nope",
        phone: "abc",
        consent: false,
      },
    });
    expect(problems).toEqual({
      fullName: "required",
      workEmail: "invalidEmail",
      phone: "invalidPhone",
      consent: "consentRequired",
    });
  });

  it("uses the CMS message for each code and flags codes without one", () => {
    const messages = {
      required: "Needed",
      invalidEmail: "Bad email",
      consentRequired: "Tick it",
    };
    expect(
      inquiryErrors(
        {
          fullName: "required",
          workEmail: "invalidEmail",
          consent: "consentRequired",
        },
        messages,
      ),
    ).toEqual({
      fields: { fullName: "Needed", workEmail: "Bad email" },
      consent: "Tick it",
      unmapped: false,
    });
    expect(
      inquiryErrors(
        { message: "linkNotAllowed", phone: "invalidPhone" },
        messages,
      ),
    ).toEqual({ fields: {}, unmapped: true });
  });

  it("posts JSON to the contact endpoint", async () => {
    const fetcher = answer(200, { status: "received" });
    expect(await sendInquiry(request, fetcher)).toEqual({ status: "received" });
    const [path, init] = fetcher.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(path).toBe(CONTACT_SUBMIT_PATH);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({
      locale: "id",
      consent: true,
      policyVersion: "2026-11",
    });
  });

  it("returns the endpoint's problems on a 400", async () => {
    const problems = { workEmail: "invalidEmail" };
    const fetcher = answer(400, { status: "invalid", problems });
    expect(await sendInquiry(request, fetcher)).toEqual({
      status: "invalid",
      problems,
    });
  });

  it("treats server errors, odd bodies and network failures as an error", async () => {
    expect(
      await sendInquiry(request, answer(503, { status: "error" })),
    ).toEqual({ status: "error" });
    expect(await sendInquiry(request, answer(200, { status: "?" }))).toEqual({
      status: "error",
    });
    expect(
      await sendInquiry(
        request,
        async () => new Response("<html>", { status: 502 }),
      ),
    ).toEqual({ status: "error" });
    expect(
      await sendInquiry(request, async () => {
        throw new Error("offline");
      }),
    ).toEqual({ status: "error" });
  });
});
