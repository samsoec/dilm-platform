import type { ComponentProps, ReactNode } from "react";

import { CheckIcon } from "@/components/icons";

import { FieldMessages, useField } from "./Field";

export type CheckboxProps = Omit<ComponentProps<"input">, "type" | "children">;

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span
      className={`relative inline-flex size-5xlarge shrink-0 ${className ?? ""}`}
    >
      <input
        {...props}
        type="checkbox"
        className="peer size-full cursor-pointer appearance-none rounded-xlarge border border-border-default bg-surface-default checked:border-surface-brand checked:bg-surface-brand focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-border-action disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-surface-disabled aria-invalid:border-border-error forced-colors:appearance-auto"
      />
      <CheckIcon
        size={16}
        className="pointer-events-none absolute inset-medium hidden text-icon-invert peer-checked:block forced-colors:peer-checked:hidden"
      />
    </span>
  );
}

export type ConsentCheckboxProps = Omit<
  CheckboxProps,
  "aria-labelledby" | "aria-invalid"
> & {
  label: ReactNode;
  helper?: string;
  error?: string;
};

export function ConsentCheckbox({
  id,
  label,
  helper,
  error,
  className,
  "aria-describedby": describedBy,
  ...props
}: ConsentCheckboxProps) {
  const field = useField(id, { helper, error }, describedBy);
  return (
    <div className={`flex flex-col gap-medium ${className ?? ""}`}>
      <div className="flex items-start gap-xxlarge">
        <Checkbox
          {...props}
          id={field.controlId}
          aria-labelledby={field.labelId}
          aria-describedby={field.describedBy}
          aria-invalid={error ? true : undefined}
        />
        <label
          id={field.labelId}
          htmlFor={field.controlId}
          className={`min-w-none text-body-3 text-text-subtle ${props.disabled ? "opacity-30" : ""}`}
        >
          {label}
        </label>
      </div>
      <FieldMessages {...field} helper={helper} error={error} />
    </div>
  );
}
