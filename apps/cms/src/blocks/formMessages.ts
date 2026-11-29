export const FORM_MESSAGE_KEYS = [
  "required",
  "invalidEmail",
  "invalidPhone",
  "consentRequired",
  "fileTypeNotAllowed",
  "fileTooLarge",
  "uploading",
  "sending",
] as const;

export type FormMessageKey = (typeof FORM_MESSAGE_KEYS)[number];

export const FORM_MESSAGE_DEFAULTS: Record<
  "en" | "id",
  Record<FormMessageKey, string>
> = {
  en: {
    required: "This field is required.",
    invalidEmail: "Enter a valid email address.",
    invalidPhone: "Enter a valid phone number.",
    consentRequired: "You must agree before sending.",
    fileTypeNotAllowed: "This file type is not allowed.",
    fileTooLarge: "This file is too large.",
    uploading: "Uploading… {percent}%",
    sending: "Sending…",
  },
  id: {
    required: "Kolom ini wajib diisi.",
    invalidEmail: "Masukkan alamat email yang valid.",
    invalidPhone: "Masukkan nomor telepon yang valid.",
    consentRequired: "Anda harus menyetujui sebelum mengirim.",
    fileTypeNotAllowed: "Jenis berkas ini tidak diizinkan.",
    fileTooLarge: "Ukuran berkas terlalu besar.",
    uploading: "Mengunggah… {percent}%",
    sending: "Mengirim…",
  },
};

export function formMessageDefault(
  key: FormMessageKey,
  locale: string | undefined,
): string {
  const table =
    locale === "id" ? FORM_MESSAGE_DEFAULTS.id : FORM_MESSAGE_DEFAULTS.en;
  return table[key];
}
