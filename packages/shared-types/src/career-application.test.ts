import { describe, expect, it } from "vitest";

import {
  CV_FIELD_LIMITS,
  checkCareerApplication,
  cvContentType,
  cvFileProblem,
} from "./career-application";

describe("cvContentType", () => {
  it("takes an allowed type, or the extension when the browser names none", () => {
    expect(cvContentType({ type: "application/pdf" })).toBe("application/pdf");
    expect(cvContentType({ type: "", name: "CV.DOC" })).toBe(
      "application/msword",
    );
    expect(cvContentType({ type: "image/png", name: "a.pdf" })).toBeUndefined();
    expect(cvContentType({ type: "", name: "a.exe" })).toBeUndefined();
  });
});

describe("cvFileProblem", () => {
  it("refuses empty and fractional sizes", () => {
    for (const size of [0, -1, 1.5, "10"]) {
      expect(cvFileProblem({ contentType: "application/pdf", size })).toBe(
        "required",
      );
    }
  });
});

describe("checkCareerApplication", () => {
  const valid = {
    fields: {
      applicantName: "Sári Wijaya",
      email: "sari.w+cv@mail.example.co.id",
      phone: "+62 812 3456 7890",
      position: "Process Engineer",
    },
    consent: true,
    policyVersion: "2026-03",
  };
  const check = (fields: object) =>
    checkCareerApplication({
      ...valid,
      fields: { ...valid.fields, ...fields },
    });

  it("accepts an ordinary application", () => {
    expect(check({})).toMatchObject({ ok: true });
  });

  it.each([
    "sari@gmail.com,",
    "sari.@gmail.com",
    "sari..w@gmail.com",
    "sári@gmail.com",
    "sari@gmail.c",
    "sari@gmail.com>",
  ])("refuses %s, which the CMS cannot save", (email) => {
    expect(check({ email })).toEqual({
      ok: false,
      problems: { email: "invalidEmail" },
    });
  });

  it.each(["applicantName", "email", "phone", "position"])(
    "refuses a control character in %s",
    (name) => {
      const value = valid.fields[name as keyof typeof valid.fields];
      for (const control of ["\u0000", "\n", "\u007f"]) {
        const broken = `${value.slice(0, 2)}${control}${value.slice(2)}`;
        expect(check({ [name]: broken })).toEqual({
          ok: false,
          problems: { [name]: "invalidCharacters" },
        });
      }
    },
  );

  it("refuses a control character in the policy version", () => {
    expect(
      checkCareerApplication({ ...valid, policyVersion: "2026\u000003" }),
    ).toEqual({
      ok: false,
      problems: { policyVersion: "invalidCharacters" },
    });
  });

  it("names every missing or overlong field", () => {
    expect(checkCareerApplication(null)).toMatchObject({ ok: false });
    const result = checkCareerApplication({
      fields: {
        applicantName: "a".repeat(CV_FIELD_LIMITS.applicantName + 1),
      },
    });
    expect(result).toEqual({
      ok: false,
      problems: {
        applicantName: "tooLong",
        email: "required",
        phone: "required",
        position: "required",
        consent: "consentRequired",
        policyVersion: "required",
      },
    });
  });
});
