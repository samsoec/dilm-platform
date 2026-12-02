import {
  CAREER_APPLY_PATH,
  CAREER_PRESIGN_PATH,
  HONEYPOT_FIELD,
  checkCareerApplication,
  cvContentType,
  cvFileProblem,
  type CareerApplyResponse,
  type CareerPresignResponse,
  type CareerProblemCode,
  type CareerProblems,
  type CvContentType,
  type CvUploadTicket,
  type SiteLocale,
} from "@dilm/shared-types";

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

export type Put = (
  ticket: CvUploadTicket,
  file: File,
  onProgress: (percent: number) => void,
) => Promise<boolean>;

type Fetcher = (input: string, init: RequestInit) => Promise<Response>;

type Io = { fetcher?: Fetcher; put?: Put };

const FIELD_OF_PROBLEM: Record<string, ApplyField | "resume" | "consent"> = {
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

export function checkApplication(request: ApplyRequest): CareerProblems {
  const checked = checkCareerApplication(bodyOf(request));
  const problems: CareerProblems = checked.ok ? {} : { ...checked.problems };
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
  problems: CareerProblems,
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

export const putWithProgress: Put = (ticket, file, onProgress) =>
  new Promise((resolve) => {
    const request = new XMLHttpRequest();
    request.open("PUT", ticket.url);
    for (const [name, value] of Object.entries(ticket.headers)) {
      request.setRequestHeader(name, value);
    }
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        );
      }
    };
    request.onload = () =>
      resolve(request.status >= 200 && request.status < 300);
    request.onerror = () => resolve(false);
    request.onabort = () => resolve(false);
    request.send(file);
  });

async function post(
  fetcher: Fetcher,
  path: string,
  body: object,
): Promise<{ status: number; body: Record<string, unknown> } | null> {
  try {
    const response = await fetcher(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const parsed: unknown = await response.json();
    if (typeof parsed !== "object" || parsed === null) return null;
    return { status: response.status, body: parsed as Record<string, unknown> };
  } catch {
    return null;
  }
}

function rejection(answer: {
  status: number;
  body: Record<string, unknown>;
}): ApplyOutcome {
  if (answer.status === 400 && answer.body.status === "invalid") {
    return {
      status: "invalid",
      problems: (answer.body.problems ?? {}) as CareerProblems,
    };
  }
  return { status: "error" };
}

export async function sendApplication(
  request: ApplyRequest,
  progress: {
    onUploading: (percent: number) => void;
    onSending: () => void;
  },
  {
    fetcher = (input, init) => fetch(input, init),
    put = putWithProgress,
  }: Io = {},
): Promise<ApplyOutcome> {
  const { file } = request.values;
  const contentType = file ? cvContentType(file) : undefined;
  if (!file || !contentType) return { status: "error" };
  progress.onUploading(0);
  const presigned = await post(fetcher, CAREER_PRESIGN_PATH, {
    ...bodyOf(request),
    file: { contentType, size: file.size },
  });
  if (!presigned) return { status: "error" };
  const presign = presigned.body as Partial<CareerPresignResponse>;
  if (presigned.status === 200 && presign.status === "received") {
    return { status: "received" };
  }
  if (presigned.status !== 200 || presign.status !== "upload") {
    return rejection(presigned);
  }
  const ticket = presign.upload as CvUploadTicket;
  if (!(await put(ticket, file, progress.onUploading))) {
    return { status: "error" };
  }
  progress.onUploading(100);
  progress.onSending();
  const applied = await post(fetcher, CAREER_APPLY_PATH, {
    ...bodyOf(request),
    submissionId: ticket.submissionId,
    contentType: contentType satisfies CvContentType,
    token: ticket.token,
  });
  if (!applied) return { status: "error" };
  const answer = applied.body as Partial<CareerApplyResponse>;
  if (applied.status === 200 && answer.status === "received") {
    return { status: "received" };
  }
  return rejection(applied);
}
