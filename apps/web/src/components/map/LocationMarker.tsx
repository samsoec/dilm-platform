import type { ComponentProps } from "react";

import { FOCUS_RING } from "../classes";

const RIPPLE =
  "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-icon-invert opacity-5 transition-interactive";

const RIPPLE_SIZES = {
  rest: [
    "size-[0.5rem] group-hover:size-[3rem]",
    "size-[1.25rem] group-hover:size-[4.25rem]",
    "size-[2rem] group-hover:size-[5.75rem]",
  ],
  active: ["size-[3rem]", "size-[4.25rem]", "size-[5.75rem]"],
};

export function LocationMarker({
  label,
  active = false,
  controls,
  className = "",
  ...props
}: Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  label: string;
  active?: boolean;
  controls?: string;
}) {
  const sizes = RIPPLE_SIZES[active ? "active" : "rest"];
  return (
    <button
      type="button"
      aria-label={label}
      {...(controls === undefined
        ? {}
        : { "aria-controls": controls, "aria-expanded": active })}
      data-allow-clip
      data-allow-overlap
      {...props}
      className={`group relative block size-[2rem] shrink-0 cursor-pointer rounded-full shadow-[0_0_0_2.847px_var(--color-border-default)] ${FOCUS_RING} ${className}`}
    >
      {sizes.map((size) => (
        <span
          key={size}
          aria-hidden
          data-allow-clip
          data-allow-overlap
          className={`${RIPPLE} ${size}`}
        />
      ))}
      <span
        aria-hidden
        className="absolute top-1/2 left-1/2 size-[1.25rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-icon-invert"
      />
    </button>
  );
}
