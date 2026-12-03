import {
  HONEYPOT_FIELD,
  checkCareerApplication,
  cvContentType,
  cvFileProblem,
  type CareerProblemCode,
  type CareerProblems,
  type SiteLocale,
} from "@dilm/shared-types";

import { CareerRejectedError, type CareerServices } from "./machine";
import { careerServices } from "./services";

export const APPLY_FIELDS = [
  "fullName",
  "email",
  "phone",
  "coverLetter",
] as const;

export type ApplyField = (typeof APPLY_FIELDS)[number];

export type ApplyValues = Record<ApplyField, string> & {
  file: File | null;
  consent: boolean;
  trap: string;
};

export type ApplyMessages = {
  required?: string | null;
  invalidEmail?: string | null;
  invalidPhone?: string | null;
  consentRequired?: string | null;
  fileTypeNotAllowed?: string | null;
  fileTooLarge?: string | null;
  uploading?: string | null;
  sending?: string | null;
};

export type ApplyProblems = CareerProblems & { coverLetter?: "required" };

export type ApplyErrors = {
  fields: Partial<Record<ApplyField | "resume", string>>;
  consent?: string;
  unmapped: boolean;
};

export type ApplyRequest = {
  values: ApplyValues;
  jobId: number | null;
  locale: SiteLocale;
  policyVersion: string;
};

export type ApplyOutcome =
  | { status: "received" }
  | { status: "invalid"; problems: CareerProblems }
  | { status: "error" };

const FIELD_OF_PROBLEM: Record<string, ApplyField | "resume" | "consent"> = {
  coverLetter: "coverLetter",
  applicantName: "fullName",
  email: "email",
  phone: "phone",
  file: "resume",
  consent: "consent",
};

const MESSAGE_OF_CODE: Partial<Record<CareerProblemCode, keyof ApplyMessages>> =
  {
    required: "required",
    invalidEmail: "invalidEmail",
    invalidPhone: "invalidPhone",
    consentRequired: "consentRequired",
    fileTypeNotAllowed: "fileTypeNotAllowed",
    fileTooLarge: "fileTooLarge",
  };

function fileInfo(file: File) {
  return { contentType: cvContentType(file), size: file.size };
}

function bodyOf({ values, jobId, locale, policyVersion }: ApplyRequest) {
  return {
    fields: {
      applicantName: values.fullName,
      email: values.email,
      phone: values.phone,
    },
    jobId,
    locale,
    consent: values.consent,
    policyVersion,
    ...(values.trap === "" ? {} : { [HONEYPOT_FIELD]: values.trap }),
  };
}

export function checkApplication(request: ApplyRequest): ApplyProblems {
  const checked = checkCareerApplication(bodyOf(request));
  const problems: ApplyProblems = checked.ok ? {} : { ...checked.problems };
  if (request.values.coverLetter.trim() === "")
    problems.coverLetter = "required";
  const { file } = request.values;
  const problem = file
    ? cvFileProblem({
        contentType: fileInfo(file).contentType ?? "",
        size: file.size,
      })
    : "required";
  if (problem) problems.file = problem;
  return problems;
}

export function applyErrors(
  problems: ApplyProblems,
  messages: ApplyMessages,
): ApplyErrors {
  const errors: ApplyErrors = { fields: {}, unmapped: false };
  for (const [name, code] of Object.entries(problems) as [
    string,
    CareerProblemCode,
  ][]) {
    const key = MESSAGE_OF_CODE[code];
    const text = key ? messages[key] : null;
    const field = FIELD_OF_PROBLEM[name];
    if (!text || !field) {
      errors.unmapped = true;
      continue;
    }
    if (field === "consent") errors.consent = text;
    else errors.fields[field] = text;
  }
  return errors;
}

export function progressText(
  template: string | null | undefined,
  percent: number,
): string {
  return (template ?? "").replace("{percent}", String(percent));
}

export async function sendApplication(
  request: ApplyRequest,
  progress: {
    onUploading: (percent: number) => void;
    onSending: () => void;
  },
  signal: AbortSignal,
  services: CareerServices = careerServices(),
): Promise<ApplyOutcome> {
  const { file } = request.values;
  const contentType = file ? cvContentType(file) : undefined;
  if (!file || !contentType || request.jobId === null)
    return { status: "error" };
  progress.onUploading(0);
  const known = { ...request, jobId: request.jobId };
  try {
    const presigned = await services.presign(
      {
        ...bodyOf(known),
        jobId: request.jobId,
        file: { contentType, size: file.size },
      },
      signal,
    );
    if (presigned.status === "received") return { status: "received" };
    const ticket = presigned.upload;
    await services.upload({ ticket, file }, signal, (percent) =>
      progress.onUploading(Math.min(100, Math.round(percent))),
    );
    progress.onUploading(100);
    progress.onSending();
    await services.enqueue(
      {
        ...bodyOf(known),
        jobId: request.jobId,
        submissionId: ticket.submissionId,
        contentType,
        token: ticket.token,
      },
      signal,
    );
    return { status: "received" };
  } catch (error) {
    if (error instanceof CareerRejectedError) {
      return { status: "invalid", problems: error.problems };
    }
    return { status: "error" };
  }
}
