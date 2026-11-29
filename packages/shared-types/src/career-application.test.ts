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
