import { useId, type ReactNode } from "react";

export type FlagCountry = "english" | "indonesia";

export type FlagProps = {
  country: FlagCountry;
  label?: string;
  className?: string;
};

const field =
  "M2 7C2 5.34315 3.34315 4 5 4H19C20.6569 4 22 5.34315 22 7V16C22 17.6569 20.6569 19 19 19H5C3.34315 19 2 17.6569 2 16V7Z";

function EnglishFlag() {
  const mask = useId();
  return (
    <>
      <path d={field} fill="#001b69" />
      <mask
        id={mask}
        maskUnits="userSpaceOnUse"
        x="2"
        y="4"
        width="20"
        height="15"
        style={{ maskType: "alpha" }}
      >
        <rect x="2" y="4" width="20" height="15" rx="3" fill="#d9d9d9" />
      </mask>
      <g mask={`url(#${mask})`}>
        <path
          d="M4.12759 4H2V6.5L19.8609 19L22 19V16.5L4.12759 4Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#ffffff"
        />
        <path
          d="M2.70962 4L22 17.5354V19H21.307L2 5.45056V4H2.70962Z"
          fill="#c9072a"
        />
        <path
          d="M20.0952 4H22V6.5C22 6.5 9.62839 14.8281 3.90476 19H2V16.5L20.0952 4Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#ffffff"
        />
        <path
          d="M22 4H21.3541L2 17.5471V19H2.70962L22 5.46151V4Z"
          fill="#c9072a"
        />
        <path
          d="M9.27341 4H14.7432V8.62682H22V14.3701H14.7432V19H9.27341V14.3701H2V8.62682H9.27341V4Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#ffffff"
        />
        <path
          d="M10.4211 4H13.5789V9.76923H22V13.2308H13.5789V19H10.4211V13.2308H2V9.76923H10.4211V4Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#c9072a"
        />
      </g>
    </>
  );
}

function IndonesiaFlag() {
  return (
    <>
      <path d={field} fill="#cf0921" />
      <path
        d="M2 12H22V16C22 17.6569 20.6569 19 19 19H5C3.34315 19 2 17.6569 2 16V12Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="#ffffff"
      />
    </>
  );
}

const designs: Record<FlagCountry, () => ReactNode> = {
  english: EnglishFlag,
  indonesia: IndonesiaFlag,
};

export function Flag({ country, label, className }: FlagProps) {
  const Design = designs[country];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      focusable="false"
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      <Design />
      <path
        d="M21.5 7C21.5 5.61929 20.3807 4.5 19 4.5H5C3.61929 4.5 2.5 5.61929 2.5 7V16C2.5 17.3807 3.61929 18.5 5 18.5H19C20.3807 18.5 21.5 17.3807 21.5 16V7ZM22.5 16C22.5 17.933 20.933 19.5 19 19.5H5C3.067 19.5 1.5 17.933 1.5 16V7C1.5 5.067 3.067 3.5 5 3.5H19C20.933 3.5 22.5 5.067 22.5 7V16Z"
        fill="var(--color-border-default)"
      />
    </svg>
  );
}
