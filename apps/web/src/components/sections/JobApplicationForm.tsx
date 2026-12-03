"use client";

import { CV_UPLOAD_TYPES, type SiteLocale } from "@dilm/shared-types";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/Button";
import { ConsentCheckbox } from "@/components/form/Checkbox";
import { FileField } from "@/components/form/FileField";
import { TextArea, TextField } from "@/components/form/fields";
import { CheckIcon } from "@/components/icons";
import {
  APPLY_FIELDS,
  applyErrors,
  checkApplication,
  progressText,
  sendApplication,
  type ApplyField,
  type ApplyMessages,
  type ApplyProblems,
  type ApplyValues,
} from "@/forms/career/apply";

import { ConsentText, type ConsentRoot } from "./ConsentText";

export type ApplicationStatus =
  "idle" | "invalid" | "uploading" | "submitting" | "success" | "error";

export type ApplicationFieldCopy = {
  label: string;
  placeholder?: string | null;
};

export type JobApplicationFormProps = {
  locale: SiteLocale;
  jobId: number | null;
  fields: Record<ApplyField | "resume", ApplicationFieldCopy>;
  consentText: ConsentRoot | null;
  policyVersion: string;
  submitLabel: string;
  uploadLabel: string;
  successMessage: string;
  errorMessage: string;
  messages: ApplyMessages;
  initial?: {
    status: ApplicationStatus;
    values?: Partial<Omit<ApplyValues, "file">>;
    fileName?: string;
    percent?: number;
    problems?: ApplyProblems;
  };
};

const INPUT: Record<
  Exclude<ApplyField, "coverLetter">,
  { type: string; autoComplete: string; inputMode?: "email" | "tel" }
> = {
  fullName: { type: "text", autoComplete: "name" },
  email: { type: "email", autoComplete: "email", inputMode: "email" },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
};

const LIMIT: Record<ApplyField, number> = {
  fullName: 120,
  email: 254,
  phone: 32,
  coverLetter: 4000,
};

const ACCEPT = [
  ...Object.keys(CV_UPLOAD_TYPES),
  ...Object.values(CV_UPLOAD_TYPES).map((extension) => `.${extension}`),
].join(",");

const ORDER = [...APPLY_FIELDS, "resume", "consent"] as const;

function read(form: HTMLFormElement): ApplyValues {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  const control = form.elements.namedItem("resume");
  const file = control instanceof HTMLInputElement ? control.files?.[0] : null;
  return {
    fullName: text("fullName"),
    email: text("email"),
    phone: text("phone"),
    coverLetter: text("coverLetter"),
    file: file && file.size > 0 ? file : null,
    consent: data.get("consent") === "on",
    trap: text("homepage"),
  };
}

export function JobApplicationForm({
  locale,
  jobId,
  fields,
  consentText,
  policyVersion,
  submitLabel,
  uploadLabel,
  successMessage,
  errorMessage,
  messages,
  initial,
}: JobApplicationFormProps) {
  const [status, setStatus] = useState<ApplicationStatus>(
    initial?.status ?? "idle",
  );
  const [problems, setProblems] = useState<ApplyProblems>(
    initial?.problems ?? {},
  );
  const [percent, setPercent] = useState(initial?.percent ?? 0);
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const announce = useRef(false);
  const flight = useRef<AbortController | null>(null);

  useEffect(() => () => flight.current?.abort(), []);

  const errors = useMemo(
    () => applyErrors(problems, messages),
    [problems, messages],
  );
  const showErrors = status === "invalid" || status === "error";
  const uploading = status === "uploading";
  const busy = uploading || status === "submitting";
  const sending = busy
    ? uploading
      ? progressText(messages.uploading, percent)
      : (messages.sending ?? "")
    : "";
  const spoken =
    busy && uploading
      ? progressText(messages.uploading, Math.floor(percent / 25) * 25)
      : sending;

  useEffect(() => {
    if (!announce.current) return;
    if (status === "success" || status === "error") notice.current?.focus();
    if (status === "invalid") {
      const first = ORDER.find((name) =>
        name === "consent" ? errors.consent : errors.fields[name],
      );
      const control = !first
        ? notice.current
        : first === "resume"
          ? document.getElementById("apply-resume-action")
          : form.current?.elements.namedItem(first);
      if (control instanceof HTMLElement) control.focus();
    }
  }, [status, errors.consent, errors.fields]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    announce.current = true;
    const request = {
      values: read(event.currentTarget),
      jobId,
      locale,
      policyVersion,
    };
    const found = checkApplication(request);
    if (Object.keys(found).length > 0) {
      setProblems(found);
      setStatus("invalid");
      return;
    }
    setProblems({});
    setPercent(0);
    setStatus("uploading");
    const controller = new AbortController();
    flight.current = controller;
    const outcome = await sendApplication(
      request,
      {
        onUploading: setPercent,
        onSending: () => setStatus("submitting"),
      },
      controller.signal,
    );
    if (controller.signal.aborted) return;
    if (outcome.status === "received") setStatus("success");
    else if (outcome.status === "invalid") {
      setProblems(outcome.problems);
      setStatus("invalid");
    } else setStatus("error");
  }

  if (jobId === null) {
    return (
      <div
        role="alert"
        data-state="unavailable"
        className="rounded-xlarge border border-border-error bg-surface-error p-xxxlarge text-body-3 text-text-error"
      >
        <p>{errorMessage}</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div
        ref={notice}
        role="status"
        tabIndex={-1}
        data-state="success"
        className="flex flex-col items-start gap-xxxlarge rounded-xlarge bg-surface-success p-xxxlarge outline-none"
      >
        <span className="flex size-8xlarge items-center justify-center rounded-full bg-surface-success-bold text-icon-invert">
          <CheckIcon size={24} />
        </span>
        <p className="text-body-2 text-text-default">{successMessage}</p>
      </div>
    );
  }

  const visibleNotice =
    status === "error" || (status === "invalid" && errors.unmapped);
  const summary = [
    ...APPLY_FIELDS.map((name) => errors.fields[name]),
    errors.fields.resume,
    errors.consent,
  ].filter(Boolean);

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      aria-busy={busy}
      data-state={status}
      className="relative flex flex-col gap-5xlarge"
    >
      <div className="flex flex-col gap-xlarge">
        {APPLY_FIELDS.map((name) => {
          const copy = fields[name];
          const shared = {
            id: `apply-${name}`,
            name,
            label: copy.label,
            placeholder: copy.placeholder ?? undefined,
            defaultValue: initial?.values?.[name],
            maxLength: LIMIT[name],
            disabled: busy,
            error: showErrors ? errors.fields[name] : undefined,
          };
          return name === "coverLetter" ? (
            <TextArea
              key={name}
              {...shared}
              required
              style={{ minHeight: "77px" }}
            />
          ) : (
            <TextField
              key={name}
              {...shared}
              required
              type={INPUT[name].type}
              autoComplete={INPUT[name].autoComplete}
              inputMode={INPUT[name].inputMode}
            />
          );
        })}
        <FileField
          id="apply-resume"
          name="resume"
          label={fields.resume.label}
          placeholder={fields.resume.placeholder ?? ""}
          actionLabel={uploadLabel}
          fileName={initial?.fileName}
          accept={ACCEPT}
          disabled={busy}
          required
          error={showErrors ? errors.fields.resume : undefined}
        />
        {uploading ? (
          <div
            role="progressbar"
            aria-label={fields.resume.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-medium w-full overflow-hidden rounded-full bg-surface-disabled"
          >
            <div
              className="h-full rounded-full bg-surface-brand transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] size-[1px] overflow-hidden"
        >
          <input
            type="text"
            name="homepage"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>
      </div>
      <div className="flex flex-col gap-4xlarge">
        <ConsentCheckbox
          id="apply-consent"
          name="consent"
          defaultChecked={initial?.values?.consent}
          disabled={busy}
          required
          error={showErrors ? errors.consent : undefined}
          label={
            consentText ? (
              <ConsentText root={consentText} locale={locale} />
            ) : null
          }
        />
        {visibleNotice || status === "invalid" ? (
          <div
            ref={notice}
            role="alert"
            tabIndex={-1}
            className={
              visibleNotice
                ? "rounded-xlarge border border-border-error bg-surface-error p-xxxlarge text-body-3 text-text-error outline-none"
                : "sr-only"
            }
          >
            {visibleNotice ? <p>{errorMessage}</p> : null}
            {status === "invalid" ? (
              <span className="sr-only">{summary.join(". ")}</span>
            ) : null}
          </div>
        ) : null}
        <div role="status" aria-live="polite" className="sr-only">
          {spoken}
        </div>
        <Button
          type="submit"
          disabled={busy}
          className="w-full"
          aria-busy={busy}
        >
          {sending || submitLabel}
        </Button>
      </div>
    </form>
  );
}
