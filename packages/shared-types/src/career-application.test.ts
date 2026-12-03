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
      coverLetter: "I would like to apply.",
    },
    jobId: 42,
    locale: "en",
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

  it("requires a cover letter", () => {
    for (const coverLetter of ["", "   \n  "]) {
      expect(check({ coverLetter })).toEqual({
        ok: false,
        problems: { coverLetter: "required" },
      });
    }
  });

  it("keeps the line breaks of a cover letter and trims its ends", () => {
    const result = check({ coverLetter: "  Dear team,\r\n\r\n\tRegards\n" });
    expect(result).toMatchObject({ ok: true });
    expect(result.ok && result.application.fields.coverLetter).toBe(
      "Dear team,\r\n\r\n\tRegards",
    );
  });

  it("refuses control characters other than line breaks and tabs in a cover letter", () => {
    for (const control of ["\u0000", "\u007f", "\u001b"]) {
      expect(check({ coverLetter: `Dear${control}team` })).toEqual({
        ok: false,
        problems: { coverLetter: "invalidCharacters" },
      });
    }
    expect(check({ coverLetter: "Dear \ud800 team" })).toEqual({
      ok: false,
      problems: { coverLetter: "invalidCharacters" },
    });
  });

  it("accepts a cover letter at its limit and refuses one over", () => {
    expect(
      check({ coverLetter: "a".repeat(CV_FIELD_LIMITS.coverLetter) }),
    ).toMatchObject({ ok: true });
    expect(
      check({ coverLetter: "a".repeat(CV_FIELD_LIMITS.coverLetter + 1) }),
    ).toEqual({ ok: false, problems: { coverLetter: "tooLong" } });
  });

  it.each(["applicantName", "email", "phone"])(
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

  it.each([
    "M. Rizal",
    "M.Rizal",
    "St. John",
    "St.John",
    "H.M. Soeharto",
    "Drs.H.Ahmad Fauzi",
    "Prof.Dr.Ir.Budi Santoso, M.Sc.",
    "Budi Santoso, S.Kom., M.T.",
    "Siti Rahma, A.Md.Keb.",
    "Dewi Lestari, S.Farm., Apt.",
    "Nur'aini O\u2019Brien-Putri",
    "Raju a/l Muthu",
    "Siti (Titi) Rahma",
    "Nguy\u1ec5n V\u0103n An",
    "\u738b\u5c0f\u660e",
    "Muh.Yusuf",
    "Moh.Ali",
    "Moch.Ali",
    "Mochamad.Rizal",
    "Muhammad.Rizal",
    "Ach.Fauzi",
    "Abd.Rahman",
    "Mohd.Faiz",
    "Sri.Wahyuni",
    "Nur.Aini",
    "Dr.rer.nat. Budi Santoso",
    "Budi Santoso, Dr.rer.nat",
    "Dewi, S.Pd., M.Si.",
    "Dewi, S.Pt., M.Th.",
    "Dewi, S.Pd.SD",
    "Dewi, S.E., Ak.CA",
    "Dewi, S.Tr., A.Md",
  ])("accepts the name %s", (applicantName) => {
    expect(check({ applicantName })).toMatchObject({ ok: true });
  });

  it.each([
    "https://evil.example",
    "Visit www.evil.example",
    "evil.com",
    "Claim at EVIL.Com now",
    "prize.evil.co.id",
    "bit.ly/abc",
    "t.me/abc",
    "s.id/abc",
    "claim-prize.click",
    "rb.gy/abc",
    "tr.ee/abc",
    "ab.de/x",
    "rb.gy",
    "tr.ee",
    "forms.gle",
    "evil.de",
    "evil.com- now",
    "evil.unlisted/prize",
    "ab.de\uff0fx",
    "win\uff0ecom",
    "\uff45\uff56\uff49\uff4c.com",
    "mail me@evil.com",
    "mailto://x",
    "\u0441\u0430\u0439\u0442.\u0440\u0444",
  ])("refuses the link in %s", (applicantName) => {
    expect(check({ applicantName })).toEqual({
      ok: false,
      problems: { applicantName: "linkNotAllowed" },
    });
  });

  it.each([
    "Call 0812345678",
    "mailto:me",
    "Sari <b>",
    "Win now!",
    "evil\u3002com",
    "a_b",
  ])("refuses the characters in %s", (applicantName) => {
    expect(check({ applicantName })).toEqual({
      ok: false,
      problems: { applicantName: "invalidCharacters" },
    });
  });

  it("needs a job id and a site language", () => {
    for (const jobId of [0, -1, 1.5, "42", 2_147_483_648]) {
      expect(checkCareerApplication({ ...valid, jobId })).toEqual({
        ok: false,
        problems: { job: "required" },
      });
    }
    expect(checkCareerApplication({ ...valid, locale: "fr" })).toEqual({
      ok: false,
      problems: { locale: "required" },
    });
  });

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
        coverLetter: "required",
        job: "required",
        locale: "required",
        consent: "consentRequired",
        policyVersion: "required",
      },
    });
  });
});
