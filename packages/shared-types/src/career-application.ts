import type { CvSubmissionFields, QueueConsent } from "./cv-queue";
import { isSiteLocale, type SiteLocale } from "./site-api";

export const PUBLIC_FORM_PATH_PREFIX = "/api/forms/";
export const CAREER_PRESIGN_PATH = `${PUBLIC_FORM_PATH_PREFIX}career/presign`;
export const CAREER_APPLY_PATH = `${PUBLIC_FORM_PATH_PREFIX}career/apply`;

export const CV_UPLOAD_PREFIX = "cv/";
export const CV_UPLOAD_EXPIRY_SECONDS = 5 * 60;
export const CV_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

export const CV_UPLOAD_TYPES = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
} as const;

export type CvContentType = keyof typeof CV_UPLOAD_TYPES;

export type CareerApplicantFields = Omit<CvSubmissionFields, "position">;

export const CV_FIELD_LIMITS = {
  applicantName: 120,
  email: 254,
  phone: 32,
  coverLetter: 4000,
} as const satisfies Record<keyof CareerApplicantFields, number>;

export const JOB_ID_MAX = 2_147_483_647;

export const POLICY_VERSION_LIMIT = 64;
export const HONEYPOT_FIELD = "homepage";

export const CV_EMAIL_PATTERN =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;

export const CONTROL_CHARACTER = /\p{Cc}/u;
export const MULTILINE_CONTROL_CHARACTER = /[^\P{Cc}\t\n\r]/u;
export const UNSENDABLE_CHARACTER = /[\p{Cs}\ufffe\uffff]/u;
const NAME_CHARACTERS =
  /^[\p{L}\p{M} .,'\u2018\u2019\u02bc`\u00b4()/\u2010-\u2015-]+$/u;
const LINK_MARKERS = /:\/\/|@|(?<![\p{L}\p{N}])www\./u;
const DOTTED_WORDS = /[\p{L}\p{M}\p{N}-]+(?:\.[\p{L}\p{M}\p{N}-]+)+\/?/gu;
const LINK_ENDINGS = new Set(
  [
    "ae ai app asia au best bid biz br buzz cc cf cfd cfm click club cn co com",
    "cyou de dev digital email eu fr fun ga gd gg gift gl gle gq gy ee help hk",
    "hu icu id im in info ink io jp kr la life link live loan lol ly me ml mobi",
    "money monster mov ms my net new news nl nz online org page pro pw quest re",
    "ro ru sbs sg sh shop site space store su support tech tk to today top tw ua",
    "uk us vip vn website win work world ws xyz za zip рф",
  ]
    .join(" ")
    .split(" "),
);
const PHONE_PATTERN = /^\+?[\d\s().-]+$/;
const PHONE_MIN_DIGITS = 6;

export interface CvFileInfo {
  contentType: string;
  size: number;
}

export interface CareerApplication {
  fields: CareerApplicantFields;
  jobId: number;
  locale: SiteLocale;
  consent: boolean;
  policyVersion: string;
  [HONEYPOT_FIELD]?: string;
}

export interface CareerPresignRequest extends CareerApplication {
  file: CvFileInfo;
}

export interface CareerApplyRequest extends CareerApplication {
  submissionId: string;
  contentType: CvContentType;
  token: string;
}

export interface CvUploadTicket {
  submissionId: string;
  token: string;
  url: string;
  headers: Record<string, string>;
}

export type CareerPresignResponse =
  { status: "upload"; upload: CvUploadTicket } | { status: "received" };

export interface CareerApplyResponse {
  status: "received";
}

export interface CareerUploadExpired {
  status: "expired";
}

export type CareerProblemCode =
  | "required"
  | "tooLong"
  | "invalidCharacters"
  | "linkNotAllowed"
  | "unknownJob"
  | "invalidEmail"
  | "invalidPhone"
  | "consentRequired"
  | "fileTypeNotAllowed"
  | "fileTooLarge";

export type CareerField =
  | keyof CareerApplicantFields
  | "job"
  | "locale"
  | "consent"
  | "policyVersion"
  | "file";

export type CareerProblems = Partial<Record<CareerField, CareerProblemCode>>;

export interface CareerRejection {
  status: "invalid";
  problems: CareerProblems;
}

export type CheckedCareerApplication = {
  fields: CareerApplicantFields;
  jobId: number;
  locale: SiteLocale;
  consent: QueueConsent;
};

export function formRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function formText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isCvContentType(value: unknown): value is CvContentType {
  return typeof value === "string" && Object.hasOwn(CV_UPLOAD_TYPES, value);
}

export function cvContentType(file: {
  type: string;
  name?: string;
}): CvContentType | undefined {
  if (isCvContentType(file.type)) return file.type;
  if (file.type !== "" && file.type !== "application/octet-stream") {
    return undefined;
  }
  const extension = file.name?.split(".").pop()?.toLowerCase();
  return (Object.keys(CV_UPLOAD_TYPES) as CvContentType[]).find(
    (type) => CV_UPLOAD_TYPES[type] === extension,
  );
}

export function cvFileProblem(value: unknown): CareerProblemCode | undefined {
  const file = formRecord(value);
  const size = file.size;
  if (typeof size !== "number" || !Number.isInteger(size) || size <= 0) {
    return "required";
  }
  if (!isCvContentType(file.contentType)) return "fileTypeNotAllowed";
  return size > CV_UPLOAD_MAX_BYTES ? "fileTooLarge" : undefined;
}

function looksLikeLink(words: string): boolean {
  if (words.endsWith("/")) return true;
  const ending = words.split(".").at(-1)!.replace(/-+$/, "");
  return LINK_ENDINGS.has(ending);
}

export function applicantNameProblem(
  name: string,
): CareerProblemCode | undefined {
  const plain = name.normalize("NFKC").toLowerCase();
  if (
    LINK_MARKERS.test(plain) ||
    (plain.match(DOTTED_WORDS) ?? []).some(looksLikeLink)
  ) {
    return "linkNotAllowed";
  }
  return NAME_CHARACTERS.test(name.normalize("NFC"))
    ? undefined
    : "invalidCharacters";
}

export function isPhoneNumber(value: string): boolean {
  return (
    PHONE_PATTERN.test(value) &&
    value.replace(/\D/g, "").length >= PHONE_MIN_DIGITS
  );
}

export function policyVersionProblem(
  policyVersion: string,
): CareerProblemCode | undefined {
  if (policyVersion === "") return "required";
  if (policyVersion.length > POLICY_VERSION_LIMIT) return "tooLong";
  return CONTROL_CHARACTER.test(policyVersion)
    ? "invalidCharacters"
    : undefined;
}

export function checkCareerApplication(
  value: unknown,
):
  | { ok: true; application: CheckedCareerApplication }
  | { ok: false; problems: CareerProblems } {
  const input = formRecord(value);
  const raw = formRecord(input.fields);
  const problems: CareerProblems = {};
  const fields = {} as CareerApplicantFields;
  for (const name of Object.keys(
    CV_FIELD_LIMITS,
  ) as (keyof CareerApplicantFields)[]) {
    const entry = formText(raw[name]);
    fields[name] = entry;
    const control =
      name === "coverLetter" ? MULTILINE_CONTROL_CHARACTER : CONTROL_CHARACTER;
    if (entry === "") problems[name] = "required";
    else if (entry.length > CV_FIELD_LIMITS[name]) problems[name] = "tooLong";
    else if (control.test(entry) || UNSENDABLE_CHARACTER.test(entry)) {
      problems[name] = "invalidCharacters";
    }
  }
  if (!problems.email && !CV_EMAIL_PATTERN.test(fields.email)) {
    problems.email = "invalidEmail";
  }
  if (!problems.phone && !isPhoneNumber(fields.phone)) {
    problems.phone = "invalidPhone";
  }
  if (!problems.applicantName) {
    const problem = applicantNameProblem(fields.applicantName);
    if (problem) problems.applicantName = problem;
  }
  const { jobId, locale } = input;
  const knownJobId =
    typeof jobId === "number" &&
    Number.isInteger(jobId) &&
    jobId > 0 &&
    jobId <= JOB_ID_MAX;
  if (!knownJobId) problems.job = "required";
  if (!isSiteLocale(locale)) problems.locale = "required";
  if (input.consent !== true) problems.consent = "consentRequired";
  const policyVersion = formText(input.policyVersion);
  const versionProblem = policyVersionProblem(policyVersion);
  if (versionProblem) problems.policyVersion = versionProblem;
  if (Object.keys(problems).length > 0) return { ok: false, problems };
  return {
    ok: true,
    application: {
      fields,
      jobId: jobId as number,
      locale: locale as SiteLocale,
      consent: { policyVersion },
    },
  };
}

export function cvUploadKey(
  tenant: string,
  submissionId: string,
  contentType: CvContentType,
): string {
  return `${CV_UPLOAD_PREFIX}${tenant}/${submissionId}.${CV_UPLOAD_TYPES[contentType]}`;
}
