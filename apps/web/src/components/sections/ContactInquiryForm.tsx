"use client";

import type { ContactProblems, SiteLocale } from "@dilm/shared-types";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/Button";
import { ConsentCheckbox } from "@/components/form/Checkbox";
import { TextArea, TextField } from "@/components/form/fields";
import { CheckIcon } from "@/components/icons";
import {
  INQUIRY_FIELDS,
  checkInquiry,
  inquiryErrors,
  sendInquiry,
  type InquiryField,
  type InquiryMessages,
  type InquiryValues,
} from "@/forms/contact/inquiry";

import { ConsentText, type ConsentRoot } from "./ConsentText";

export type InquiryStatus =
  "idle" | "invalid" | "submitting" | "success" | "error";

export type InquiryFieldCopy = { label: string; placeholder?: string | null };

export type ContactInquiryFormProps = {
  locale: SiteLocale;
  fields: Record<InquiryField, InquiryFieldCopy>;
  consentText: ConsentRoot | null;
  policyVersion: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
  messages: InquiryMessages;
  initial?: {
    status: InquiryStatus;
    values?: Partial<InquiryValues>;
    problems?: ContactProblems;
  };
};

const INPUT: Record<
  InquiryField,
  { type: string; autoComplete: string; inputMode?: "email" | "tel" }
> = {
  fullName: { type: "text", autoComplete: "name" },
  company: { type: "text", autoComplete: "organization" },
  workEmail: { type: "email", autoComplete: "email", inputMode: "email" },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
  message: { type: "text", autoComplete: "off" },
};

const LIMIT: Record<InquiryField, number> = {
  fullName: 120,
  company: 160,
  workEmail: 254,
  phone: 32,
  message: 4000,
};

function read(form: HTMLFormElement): InquiryValues {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    fullName: text("fullName"),
    company: text("company"),
    workEmail: text("workEmail"),
    phone: text("phone"),
    message: text("message"),
    consent: data.get("consent") === "on",
    trap: text("homepage"),
  };
}

export function ContactInquiryForm({
  locale,
  fields,
  consentText,
  policyVersion,
  submitLabel,
  successMessage,
  errorMessage,
  messages,
  initial,
}: ContactInquiryFormProps) {
  const [status, setStatus] = useState<InquiryStatus>(
    initial?.status ?? "idle",
  );
  const [problems, setProblems] = useState<ContactProblems>(
    initial?.problems ?? {},
  );
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const announce = useRef(false);

  const errors = useMemo(
    () => inquiryErrors(problems, messages),
    [problems, messages],
  );
  const showErrors = status === "invalid" || status === "error";
  const submitting = status === "submitting";

  useEffect(() => {
    if (!announce.current) return;
    if (status === "success" || status === "error") notice.current?.focus();
    if (status === "invalid") {
      const names: string[] = [...INQUIRY_FIELDS, "consent"];
      const first = names.find((name) =>
        name === "consent"
          ? errors.consent
          : errors.fields[name as InquiryField],
      );
      const control = first
        ? form.current?.elements.namedItem(first)
        : notice.current;
      if (control instanceof HTMLElement) control.focus();
    }
  }, [status, errors.consent, errors.fields]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    announce.current = true;
    const values = read(event.currentTarget);
    const request = { values, locale, policyVersion };
    const found = checkInquiry(request);
    if (Object.keys(found).length > 0) {
      setProblems(found);
      setStatus("invalid");
      return;
    }
    setProblems({});
    setStatus("submitting");
    const outcome = await sendInquiry(request);
    if (outcome.status === "received") setStatus("success");
    else if (outcome.status === "invalid") {
      setProblems(outcome.problems);
      setStatus("invalid");
    } else setStatus("error");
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
    ...INQUIRY_FIELDS.map((name) => errors.fields[name]),
    errors.consent,
  ].filter(Boolean);

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      aria-busy={submitting}
      data-state={status}
      className="relative flex flex-col gap-5xlarge"
    >
      <div className="flex flex-col gap-xlarge">
        {INQUIRY_FIELDS.map((name) => {
          const copy = fields[name];
          const shared = {
            id: `inquiry-${name}`,
            name,
            label: copy.label,
            placeholder: copy.placeholder ?? undefined,
            defaultValue: initial?.values?.[name],
            maxLength: LIMIT[name],
            disabled: submitting,
            required: true,
            error: showErrors ? errors.fields[name] : undefined,
          };
          return name === "message" ? (
            <TextArea key={name} {...shared} style={{ minHeight: "77px" }} />
          ) : (
            <TextField
              key={name}
              {...shared}
              type={INPUT[name].type}
              autoComplete={INPUT[name].autoComplete}
              inputMode={INPUT[name].inputMode}
            />
          );
        })}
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
          id="inquiry-consent"
          name="consent"
          defaultChecked={initial?.values?.consent}
          disabled={submitting}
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
          {submitting ? messages.sending : null}
        </div>
        <Button
          type="submit"
          disabled={submitting}
          className="w-full"
          aria-busy={submitting}
        >
          {submitting && messages.sending ? messages.sending : submitLabel}
        </Button>
      </div>
    </form>
  );
}
