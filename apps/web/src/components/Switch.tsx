"use client";

import { useState, type ComponentProps } from "react";

import { FOCUS_RING } from "./classes";

export type SwitchProps = Omit<
  ComponentProps<"button">,
  "children" | "onClick" | "aria-label"
> & {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Switch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  ...props
}: SwitchProps) {
  const [own, setOwn] = useState(defaultChecked);
  const on = checked ?? own;
  return (
    <button
      type="button"
      {...props}
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        setOwn(!on);
        onCheckedChange?.(!on);
      }}
      className={`flex h-5xlarge w-[calc(var(--spacing-7xlarge)+var(--spacing-medium))] shrink-0 rounded-full p-small transition-interactive ${FOCUS_RING} ${
        on ? "bg-surface-success-bold" : "bg-surface-disabled"
      } ${disabled ? "cursor-not-allowed opacity-30" : "cursor-pointer"}`}
    >
      <span
        className={`size-4xlarge rounded-full bg-icon-invert transition-interactive ${
          on ? "translate-x-4xlarge" : ""
        }`}
      />
    </button>
  );
}
