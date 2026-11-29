import type { CvSubmissionFields, QueueConsent } from "./cv-queue";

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

export const CV_FIELD_LIMITS = {
  applicantName: 120,
  email: 254,
  phone: 32,
  position: 200,
} as const satisfies Record<keyof CvSubmissionFields, number>;

export const POLICY_VERSION_LIMIT = 64;
export const HONEYPOT_FIELD = "homepage";

export const CV_EMAIL_PATTERN =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;

const CONTROL_CHARACTER = /\p{Cc}/u;
const PHONE_PATTERN = /^\+?[\d\s().-]+$/;
const PHONE_MIN_DIGITS = 6;

export interface CvFileInfo {
  contentType: string;
  size: number;
}

export interface CareerApplication {
  fields: CvSubmissionFields;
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
}

export interface CvUploadTicket {
  submissionId: string;
  url: string;
  headers: Record<string, string>;
}

export type CareerPresignResponse =
  { status: "upload"; upload: CvUploadTicket } | { status: "received" };

export interface CareerApplyResponse {
  status: "received";
}

export type CareerProblemCode =
  | "required"
  | "tooLong"
  | "invalidCharacters"
  | "invalidEmail"
  | "invalidPhone"
  | "consentRequired"
  | "fileTypeNotAllowed"
  | "fileTooLarge";

export type CareerField =
  keyof CvSubmissionFields | "consent" | "policyVersion" | "file";

export type CareerProblems = Partial<Record<CareerField, CareerProblemCode>>;

export interface CareerRejection {
  status: "invalid";
  problems: CareerProblems;
}

export type CheckedCareerApplication = {
  fields: CvSubmissionFields;
  consent: QueueConsent;
};

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown): string {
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
  const file = record(value);
  const size = file.size;
  if (typeof size !== "number" || !Number.isInteger(size) || size <= 0) {
    return "required";
  }
  if (!isCvContentType(file.contentType)) return "fileTypeNotAllowed";
  return size > CV_UPLOAD_MAX_BYTES ? "fileTooLarge" : undefined;
}

export function checkCareerApplication(
  value: unknown,
):
  | { ok: true; application: CheckedCareerApplication }
  | { ok: false; problems: CareerProblems } {
  const input = record(value);
  const raw = record(input.fields);
  const problems: CareerProblems = {};
  const fields = {} as CvSubmissionFields;
  for (const name of Object.keys(
    CV_FIELD_LIMITS,
  ) as (keyof CvSubmissionFields)[]) {
    const entry = text(raw[name]);
    fields[name] = entry;
    if (entry === "") problems[name] = "required";
    else if (entry.length > CV_FIELD_LIMITS[name]) problems[name] = "tooLong";
    else if (CONTROL_CHARACTER.test(entry)) {
      problems[name] = "invalidCharacters";
    }
  }
  if (!problems.email && !CV_EMAIL_PATTERN.test(fields.email)) {
    problems.email = "invalidEmail";
  }
  if (
    !problems.phone &&
    (!PHONE_PATTERN.test(fields.phone) ||
      fields.phone.replace(/\D/g, "").length < PHONE_MIN_DIGITS)
  ) {
    problems.phone = "invalidPhone";
  }
  if (input.consent !== true) problems.consent = "consentRequired";
  const policyVersion = text(input.policyVersion);
  if (policyVersion === "") problems.policyVersion = "required";
  else if (policyVersion.length > POLICY_VERSION_LIMIT) {
    problems.policyVersion = "tooLong";
  } else if (CONTROL_CHARACTER.test(policyVersion)) {
    problems.policyVersion = "invalidCharacters";
  }
  if (Object.keys(problems).length > 0) return { ok: false, problems };
  return { ok: true, application: { fields, consent: { policyVersion } } };
}

export function cvUploadKey(
  tenant: string,
  submissionId: string,
  contentType: CvContentType,
): string {
  return `${CV_UPLOAD_PREFIX}${tenant}/${submissionId}.${CV_UPLOAD_TYPES[contentType]}`;
}
