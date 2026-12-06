export const IR_DOCUMENT_TYPE_OPTIONS = [
  { value: "public-disclosure", label: "Public disclosure" },
  { value: "annual-report", label: "Annual report" },
  { value: "quarterly-report", label: "Quarterly report" },
  { value: "audited-financial", label: "Audited financial" },
  { value: "news", label: "News" },
  { value: "sustainability-report", label: "Sustainability report" },
] as const;

export type IrDocumentType = (typeof IR_DOCUMENT_TYPE_OPTIONS)[number]["value"];

export const IR_DOCUMENT_TYPES = IR_DOCUMENT_TYPE_OPTIONS.map(
  ({ value }) => value,
);

export const IR_LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  id: "Indonesian",
};

export function irTypeLabel(value: unknown): string {
  const known = IR_DOCUMENT_TYPE_OPTIONS.find(
    (option) => option.value === value,
  );
  if (known) return known.label;
  const text = typeof value === "string" ? value.replace(/-/g, " ") : "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}
