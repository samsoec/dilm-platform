import {
  CONTACT_SUBMIT_PATH,
  HONEYPOT_FIELD,
  checkContactInquiry,
  type ContactProblemCode,
  type ContactProblems,
  type ContactSubmissionFields,
  type SiteLocale,
} from "@dilm/shared-types";

export const INQUIRY_FIELDS = [
  "fullName",
  "company",
  "workEmail",
  "phone",
  "message",
] as const satisfies readonly (keyof ContactSubmissionFields)[];

export type InquiryField = (typeof INQUIRY_FIELDS)[number];

export type InquiryValues = Record<InquiryField, string> & {
  consent: boolean;
  trap: string;
};

export type InquiryMessages = {
  required?: string | null;
  invalidEmail?: string | null;
  invalidPhone?: string | null;
  consentRequired?: string | null;
  sending?: string | null;
};

export type InquiryErrors = {
  fields: Partial<Record<InquiryField, string>>;
  consent?: string;
  unmapped: boolean;
};

export type InquiryOutcome =
  | { status: "received" }
  | { status: "invalid"; problems: ContactProblems }
  | { status: "error" };

export type InquiryRequest = {
  values: InquiryValues;
  locale: SiteLocale;
  policyVersion: string;
};

type Fetcher = (input: string, init: RequestInit) => Promise<Response>;

export function inquiryBody({ values, locale, policyVersion }: InquiryRequest) {
  const { consent, trap, ...fields } = values;
  return {
    fields,
    locale,
    consent,
    policyVersion,
    ...(trap === "" ? {} : { [HONEYPOT_FIELD]: trap }),
  };
}

export function checkInquiry(request: InquiryRequest): ContactProblems {
  const checked = checkContactInquiry(inquiryBody(request));
  return checked.ok ? {} : checked.problems;
}

const CODE_MESSAGE: Partial<Record<ContactProblemCode, keyof InquiryMessages>> =
  {
    required: "required",
    invalidEmail: "invalidEmail",
    invalidPhone: "invalidPhone",
    consentRequired: "consentRequired",
  };

export function inquiryErrors(
  problems: ContactProblems,
  messages: InquiryMessages,
): InquiryErrors {
  const errors: InquiryErrors = { fields: {}, unmapped: false };
  for (const [name, code] of Object.entries(problems) as [
    string,
    ContactProblemCode,
  ][]) {
    const key = CODE_MESSAGE[code];
    const text = key ? messages[key] : null;
    const field = name as InquiryField | "consent";
    if (!text) {
      errors.unmapped = true;
      continue;
    }
    if (field === "consent") errors.consent = text;
    else if ((INQUIRY_FIELDS as readonly string[]).includes(field)) {
      errors.fields[field as InquiryField] = text;
    } else errors.unmapped = true;
  }
  return errors;
}

export async function sendInquiry(
  request: InquiryRequest,
  fetcher: Fetcher = (input, init) => fetch(input, init),
): Promise<InquiryOutcome> {
  let response: Response;
  try {
    response = await fetcher(CONTACT_SUBMIT_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(inquiryBody(request)),
    });
  } catch {
    return { status: "error" };
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { status: "error" };
  }
  const result = body as { status?: string; problems?: ContactProblems };
  if (response.ok && result.status === "received") {
    return { status: "received" };
  }
  if (response.status === 400 && result.status === "invalid") {
    return { status: "invalid", problems: result.problems ?? {} };
  }
  return { status: "error" };
}
