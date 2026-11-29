import {
  CONTROL_CHARACTER,
  CV_EMAIL_PATTERN,
  HONEYPOT_FIELD,
  PUBLIC_FORM_PATH_PREFIX,
  applicantNameProblem,
  formRecord,
  formText,
  isPhoneNumber,
  policyVersionProblem,
  type CareerProblemCode,
} from "./career-application";
import {
  CONTACT_FIELD_LIMITS,
  type ContactSubmissionFields,
  type QueueConsent,
} from "./cv-queue";
import { isSiteLocale, type SiteLocale } from "./site-api";

export const CONTACT_SUBMIT_PATH = `${PUBLIC_FORM_PATH_PREFIX}contact`;

const MESSAGE_CONTROL_CHARACTER = /[^\P{Cc}\t\n\r]/u;
const UNSENDABLE_CHARACTER = /[\p{Cs}\ufffe\uffff]/u;

export interface ContactInquiry {
  fields: ContactSubmissionFields;
  locale: SiteLocale;
  consent: boolean;
  policyVersion: string;
  [HONEYPOT_FIELD]?: string;
}

export interface ContactSubmitResponse {
  status: "received";
}

export type ContactProblemCode = Extract<
  CareerProblemCode,
  | "required"
  | "tooLong"
  | "invalidCharacters"
  | "linkNotAllowed"
  | "invalidEmail"
  | "invalidPhone"
  | "consentRequired"
>;

export type ContactField =
  keyof ContactSubmissionFields | "locale" | "consent" | "policyVersion";

export type ContactProblems = Partial<Record<ContactField, ContactProblemCode>>;

export interface ContactRejection {
  status: "invalid";
  problems: ContactProblems;
}

export type CheckedContactInquiry = {
  fields: ContactSubmissionFields;
  locale: SiteLocale;
  consent: QueueConsent;
};

export function checkContactInquiry(
  value: unknown,
):
  | { ok: true; inquiry: CheckedContactInquiry }
  | { ok: false; problems: ContactProblems } {
  const input = formRecord(value);
  const raw = formRecord(input.fields);
  const problems: ContactProblems = {};
  const fields = {} as ContactSubmissionFields;
  for (const name of Object.keys(
    CONTACT_FIELD_LIMITS,
  ) as (keyof ContactSubmissionFields)[]) {
    const entry = formText(raw[name]);
    fields[name] = entry;
    const control =
      name === "message" ? MESSAGE_CONTROL_CHARACTER : CONTROL_CHARACTER;
    if (entry === "") problems[name] = "required";
    else if (entry.length > CONTACT_FIELD_LIMITS[name]) {
      problems[name] = "tooLong";
    } else if (control.test(entry) || UNSENDABLE_CHARACTER.test(entry)) {
      problems[name] = "invalidCharacters";
    }
  }
  if (!problems.workEmail && !CV_EMAIL_PATTERN.test(fields.workEmail)) {
    problems.workEmail = "invalidEmail";
  }
  if (!problems.phone && !isPhoneNumber(fields.phone)) {
    problems.phone = "invalidPhone";
  }
  if (!problems.fullName) {
    const problem = applicantNameProblem(fields.fullName);
    if (problem) {
      problems.fullName = problem as ContactProblemCode;
    }
  }
  const { locale } = input;
  if (!isSiteLocale(locale)) problems.locale = "required";
  if (input.consent !== true) problems.consent = "consentRequired";
  const policyVersion = formText(input.policyVersion);
  const versionProblem = policyVersionProblem(policyVersion);
  if (versionProblem) {
    problems.policyVersion = versionProblem as ContactProblemCode;
  }
  if (Object.keys(problems).length > 0) return { ok: false, problems };
  return {
    ok: true,
    inquiry: {
      fields,
      locale: locale as SiteLocale,
      consent: { policyVersion },
    },
  };
}
