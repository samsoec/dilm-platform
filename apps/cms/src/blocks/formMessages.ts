import type { NamedGroupField } from "payload";

import { withSameAsEnTag } from "../fields/layoutEditor";
import type { localization } from "../localization";

export const PERCENT_TOKEN = "{percent}";

const en = {
  required: "This field is required",
  invalidEmail: "Enter a valid email address",
  invalidPhone: "Enter a valid phone number",
  consentRequired: "Tick the consent box to send the form",
  fileTypeNotAllowed: "This file type is not allowed",
  fileTooLarge: "This file is too large",
  uploading: "Uploading… {percent}%",
  sending: "Sending…",
};

export type FormMessageName = keyof typeof en;

export const FORM_MESSAGE_DEFAULTS: Record<
  (typeof localization.locales)[number],
  Record<FormMessageName, string>
> = {
  en,
  id: {
    required: "Kolom ini wajib diisi",
    invalidEmail: "Masukkan alamat email yang valid",
    invalidPhone: "Masukkan nomor telepon yang valid",
    consentRequired: "Centang kotak persetujuan untuk mengirim formulir",
    fileTypeNotAllowed: "Jenis file ini tidak diizinkan",
    fileTooLarge: "Ukuran file ini terlalu besar",
    uploading: "Mengunggah… {percent}%",
    sending: "Mengirim…",
  },
};

const LABELS: Record<FormMessageName, string> = {
  required: "Required field",
  invalidEmail: "Invalid email",
  invalidPhone: "Invalid phone number",
  consentRequired: "Consent required",
  fileTypeNotAllowed: "File type not allowed",
  fileTooLarge: "File too large",
  uploading: "Uploading",
  sending: "Sending",
};

export const FORM_MESSAGE_NAMES = Object.keys(en) as FormMessageName[];

export function validateUploadingMessage(value: unknown): true | string {
  if (typeof value !== "string" || value.trim() === "") return true;
  return value.includes(PERCENT_TOKEN)
    ? true
    : `Keep ${PERCENT_TOKEN} in this message. The website replaces it with the upload progress.`;
}

function defaultMessage(name: FormMessageName) {
  return ({ locale }: { locale?: string }) =>
    (locale === "id" ? FORM_MESSAGE_DEFAULTS.id : FORM_MESSAGE_DEFAULTS.en)[
      name
    ];
}

export function formMessagesGroup(): NamedGroupField {
  return {
    name: "messages",
    label: "Validation and upload messages",
    type: "group",
    admin: {
      description:
        "Shown to visitors while they fill in and send the form, in each language.",
    },
    fields: FORM_MESSAGE_NAMES.map((name) =>
      withSameAsEnTag({
        name,
        label: LABELS[name],
        type: "text",
        localized: true,
        defaultValue: defaultMessage(name),
        ...(name === "uploading"
          ? {
              validate: validateUploadingMessage,
              admin: {
                description: `Keep ${PERCENT_TOKEN}: it becomes the upload progress.`,
              },
            }
          : {}),
      }),
    ),
  };
}
