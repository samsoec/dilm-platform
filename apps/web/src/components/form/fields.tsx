import type { ComponentProps, ComponentType } from "react";

import {
  ChevronDownIcon,
  SearchIcon,
  type IconProps,
} from "@/components/icons";

import {
  FIELD_TEXT,
  FieldBox,
  FieldMessages,
  IconSlot,
  ONE_LINE,
  useField,
  type FieldCopy,
} from "./Field";

type Icons = {
  iconStart?: ComponentType<IconProps>;
  iconEnd?: ComponentType<IconProps>;
};

type Control<Tag extends "input" | "textarea" | "select"> = Omit<
  ComponentProps<Tag>,
  "children" | "aria-labelledby" | "aria-invalid"
> &
  FieldCopy &
  Icons & { hideLabel?: boolean };

export type TextFieldProps = Control<"input">;

export function TextField({
  id,
  label,
  helper,
  error,
  hideLabel,
  iconStart,
  iconEnd,
  className,
  disabled,
  "aria-describedby": describedBy,
  ...props
}: TextFieldProps) {
  const field = useField(id, { helper, error }, describedBy);
  return (
    <div className={`flex flex-col gap-medium ${className ?? ""}`}>
      <FieldBox
        {...field}
        label={label}
        hideLabel={hideLabel}
        disabled={disabled}
        invalid={Boolean(error)}
      >
        {iconStart ? <IconSlot icon={iconStart} disabled={disabled} /> : null}
        <input
          type="text"
          {...props}
          id={field.controlId}
          disabled={disabled}
          aria-labelledby={field.labelId}
          aria-describedby={field.describedBy}
          aria-invalid={error ? true : undefined}
          className={`${FIELD_TEXT} ${ONE_LINE}`}
        />
        {iconEnd ? <IconSlot icon={iconEnd} disabled={disabled} /> : null}
      </FieldBox>
      <FieldMessages {...field} helper={helper} error={error} />
    </div>
  );
}

export type SearchFieldProps = Omit<TextFieldProps, "type" | "hideLabel">;

export function SearchField({
  iconStart = SearchIcon,
  ...props
}: SearchFieldProps) {
  return <TextField {...props} iconStart={iconStart} type="search" hideLabel />;
}

export type TextAreaProps = Control<"textarea">;

export function TextArea({
  id,
  label,
  helper,
  error,
  hideLabel,
  iconStart,
  iconEnd,
  className,
  disabled,
  "aria-describedby": describedBy,
  ...props
}: TextAreaProps) {
  const field = useField(id, { helper, error }, describedBy);
  return (
    <div className={`flex flex-col gap-medium ${className ?? ""}`}>
      <FieldBox
        {...field}
        label={label}
        hideLabel={hideLabel}
        disabled={disabled}
        invalid={Boolean(error)}
      >
        {iconStart ? <IconSlot icon={iconStart} disabled={disabled} /> : null}
        <textarea
          rows={3}
          {...props}
          id={field.controlId}
          disabled={disabled}
          aria-labelledby={field.labelId}
          aria-describedby={field.describedBy}
          aria-invalid={error ? true : undefined}
          className={`${FIELD_TEXT} block field-sizing-content min-h-[round(up,3lh,1px)] resize-none`}
        />
        {iconEnd ? <IconSlot icon={iconEnd} disabled={disabled} /> : null}
      </FieldBox>
      <FieldMessages {...field} helper={helper} error={error} />
    </div>
  );
}

export type SelectOption = { value: string; label: string };

const BELOW_LABEL =
  "pt-[calc(var(--spacing-xxxlarge)+round(up,var(--typography-body-body-3-line-height),1px)+var(--spacing-xlarge))] pb-xxxlarge";

export type SelectFieldProps = Control<"select"> & {
  options: SelectOption[];
  placeholder?: string;
};

export function SelectField({
  id,
  label,
  helper,
  error,
  hideLabel,
  iconStart,
  iconEnd = ChevronDownIcon,
  className,
  disabled,
  options,
  placeholder,
  "aria-describedby": describedBy,
  ...props
}: SelectFieldProps) {
  const field = useField(id, { helper, error }, describedBy);
  const uncontrolled =
    props.value === undefined && props.defaultValue === undefined;
  return (
    <div className={`flex flex-col gap-medium ${className ?? ""}`}>
      <FieldBox
        {...field}
        label={label}
        hideLabel={hideLabel}
        disabled={disabled}
        invalid={Boolean(error)}
        singleLineLabel
      >
        {iconStart ? <IconSlot icon={iconStart} disabled={disabled} /> : null}
        <span className={`block min-w-none flex-1 text-body-2 ${ONE_LINE}`}>
          <select
            {...props}
            {...(placeholder !== undefined && uncontrolled
              ? { defaultValue: "" }
              : {})}
            id={field.controlId}
            disabled={disabled}
            aria-labelledby={field.labelId}
            aria-describedby={field.describedBy}
            aria-invalid={error ? true : undefined}
            data-allow-overlap
            className={[
              FIELD_TEXT,
              "absolute inset-none size-full cursor-pointer appearance-none truncate rounded-xlarge has-[option[value='']:checked]:opacity-30 [&>option]:text-text-default",
              iconStart
                ? "pl-[calc(var(--spacing-xxxlarge)+var(--spacing-4xlarge)+var(--spacing-xlarge))]"
                : "pl-xxxlarge",
              "pr-[calc(var(--spacing-xxxlarge)+var(--spacing-4xlarge)+var(--spacing-xlarge))]",
              hideLabel ? "" : BELOW_LABEL,
            ].join(" ")}
          >
            {placeholder !== undefined ? (
              <option value="">{placeholder}</option>
            ) : null}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </span>
        <IconSlot icon={iconEnd} disabled={disabled} />
      </FieldBox>
      <FieldMessages {...field} helper={helper} error={error} />
    </div>
  );
}
