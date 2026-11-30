"use client";

import type { ChangeEvent, ComponentProps } from "react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/Button";

import {
  FIELD_TEXT,
  FieldBox,
  FieldMessages,
  ONE_LINE,
  useField,
  type FieldCopy,
} from "./Field";

export type FileFieldProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "value" | "defaultValue" | "placeholder" | "ref"
> &
  FieldCopy & {
    placeholder: string;
    actionLabel: string;
    fileName?: string;
  };

export function FileField({
  id,
  label,
  helper,
  error,
  placeholder,
  actionLabel,
  fileName,
  className,
  disabled,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: FileFieldProps) {
  const field = useField(id, { helper, error }, describedBy);
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState("");
  const shown = fileName ?? picked;
  const buttonId = `${field.controlId}-action`;
  const statusId = `${field.controlId}-status`;

  useEffect(() => {
    const form = input.current?.form;
    const clear = () => setPicked("");
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);

  function change(event: ChangeEvent<HTMLInputElement>) {
    const target = event.target;
    onChange?.(event);
    setPicked([...(target.files ?? [])].map((file) => file.name).join(", "));
  }

  return (
    <div className={`flex flex-col gap-medium ${className ?? ""}`}>
      <FieldBox
        {...field}
        as="div"
        label={label}
        disabled={disabled}
        invalid={Boolean(error)}
      >
        <input
          ref={input}
          {...props}
          id={field.controlId}
          type="file"
          disabled={disabled}
          onChange={change}
          tabIndex={-1}
          aria-hidden
          className="sr-only"
        />
        <input
          type="text"
          readOnly
          disabled={disabled}
          tabIndex={-1}
          aria-hidden
          value={shown}
          placeholder={placeholder}
          onClick={() => input.current?.click()}
          className={`${FIELD_TEXT} ${ONE_LINE} cursor-pointer truncate`}
        />
        <span id={statusId} aria-live="polite" className="sr-only">
          {shown || placeholder}
        </span>
        <Button
          id={buttonId}
          kind="link"
          variant="invert"
          disabled={disabled}
          aria-labelledby={`${field.labelId} ${buttonId}`}
          aria-describedby={[statusId, field.describedBy]
            .filter(Boolean)
            .join(" ")}
          onClick={() => input.current?.click()}
          className="shrink-0 self-center"
        >
          {actionLabel}
        </Button>
      </FieldBox>
      <FieldMessages {...field} helper={helper} error={error} />
    </div>
  );
}
