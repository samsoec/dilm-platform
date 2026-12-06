import type { ComponentType, ReactNode } from "react";
import { useId } from "react";

import type { IconProps } from "@/components/icons";

export type FieldCopy = {
  label: string;
  helper?: string;
  error?: string;
};

export const FIELD_TEXT =
  "min-w-none flex-1 bg-transparent text-body-2 text-text-default outline-none placeholder:text-text-default placeholder:opacity-30 disabled:cursor-not-allowed disabled:text-text-default disabled:not-placeholder-shown:opacity-30";

export const ONE_LINE = "h-[round(up,1lh,1px)]";

export function useField(
  id: string | undefined,
  { helper, error }: Pick<FieldCopy, "helper" | "error">,
  describedBy?: string,
) {
  const generated = useId();
  const controlId = id ?? generated;
  const labelId = `${controlId}-label`;
  const helperId = helper ? `${controlId}-helper` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return {
    controlId,
    labelId,
    helperId,
    errorId,
    describedBy:
      [describedBy, helperId, errorId].filter(Boolean).join(" ") || undefined,
  };
}

export function FieldMessages({
  helper,
  helperId,
  error,
  errorId,
}: {
  helper?: string;
  helperId?: string;
  error?: string;
  errorId?: string;
}) {
  return (
    <>
      {helper ? (
        <p id={helperId} className="text-body-3 text-text-subtle">
          {helper}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-body-3 text-text-error">
          {error}
        </p>
      ) : null}
    </>
  );
}

function boxClasses(disabled: boolean, invalid: boolean) {
  if (disabled) {
    return "cursor-not-allowed bg-surface-disabled inset-ring-border-disabled";
  }
  const border = invalid
    ? "inset-ring-border-error"
    : "inset-ring-border-default";
  return `bg-surface-default motion-safe:transition-interactive ${border} focus-within:inset-ring-border-action`;
}

function labelClasses(disabled: boolean, invalid: boolean) {
  if (disabled) return "text-text-default opacity-30";
  const color = invalid ? "text-text-error" : "text-text-subtle";
  return `${color} motion-safe:transition-interactive group-focus-within/field:text-text-action`;
}

export function FieldBox({
  as: Box = "label",
  controlId,
  labelId,
  label,
  hideLabel = false,
  disabled = false,
  invalid = false,
  singleLineLabel = false,
  children,
}: {
  as?: "label" | "div";
  controlId: string;
  labelId: string;
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  singleLineLabel?: boolean;
  children: ReactNode;
}) {
  return (
    <Box
      {...(Box === "label" ? { htmlFor: controlId } : {})}
      className={[
        "group/field relative flex flex-col gap-xlarge rounded-xlarge px-xxxlarge inset-ring forced-colors:outline forced-colors:focus-within:outline-2",
        hideLabel ? "min-h-8xlarge justify-center" : "py-xxxlarge",
        boxClasses(disabled, invalid),
      ].join(" ")}
    >
      <span
        id={labelId}
        className={
          hideLabel
            ? "sr-only"
            : `block min-h-[round(up,1lh,1px)] text-body-3 ${singleLineLabel ? "truncate" : ""} ${labelClasses(disabled, invalid)}`
        }
      >
        {label}
      </span>
      <span className="flex gap-xlarge">{children}</span>
    </Box>
  );
}

export function IconSlot({
  icon: SlotIcon,
  disabled = false,
}: {
  icon: ComponentType<IconProps>;
  disabled?: boolean;
}) {
  return (
    <span
      className={`flex shrink-0 flex-col self-stretch text-icon-default ${disabled ? "opacity-30" : ""}`}
    >
      <span className={`flex items-center text-body-2 ${ONE_LINE}`}>
        <SlotIcon size={20} />
      </span>
    </span>
  );
}
