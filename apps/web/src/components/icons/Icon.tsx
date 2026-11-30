import type { ReactNode } from "react";

export type IconProps = {
  size?: number;
  label?: string;
  className?: string;
};

export function Icon({
  size = 24,
  label,
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      focusable="false"
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      {children}
    </svg>
  );
}
