import type { Locale } from "@/tenant/locales";

import { Button } from "../Button";
import { Chip } from "../Chip";
import { WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "../classes";
import { PlaceholderIcon } from "../icons";

export type PopupPointer = "up" | "down" | "left" | "right";

export type PopupCompany = {
  name: string;
  line: string;
  action: { label: string; href: string };
  products: string[];
};

const LAYOUT: Record<PopupPointer, string> = {
  up: "flex-col",
  down: "flex-col-reverse",
  left: "flex-row",
  right: "flex-row-reverse",
};

const TRIANGLE: Record<PopupPointer, { box: string; points: string }> = {
  up: { box: "0 0 24 12", points: "0,12 12,0 24,12" },
  down: { box: "0 0 24 12", points: "0,0 12,12 24,0" },
  left: { box: "0 0 12 24", points: "12,0 0,12 12,24" },
  right: { box: "0 0 12 24", points: "0,0 12,12 0,24" },
};

function Pointer({ pointer }: { pointer: PopupPointer }) {
  const { box, points } = TRIANGLE[pointer];
  const horizontal = pointer === "up" || pointer === "down";
  return (
    <div
      aria-hidden
      className={
        horizontal ? "h-[0.75rem] w-full px-4xlarge" : "w-[0.75rem] pt-4xlarge"
      }
    >
      <svg
        viewBox={box}
        className={`block fill-current text-surface-default ${horizontal ? "h-[0.75rem] w-[1.5rem]" : "h-[1.5rem] w-[0.75rem]"}`}
      >
        <polygon points={points} />
      </svg>
    </div>
  );
}

export function LocationPopup({
  id,
  region,
  title,
  headingLevel = 3,
  companies,
  pointer = "up",
  locale,
}: {
  id?: string;
  region: string;
  title: string;
  headingLevel?: 2 | 3 | 4;
  companies: PopupCompany[];
  pointer?: PopupPointer;
  locale: Locale;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div
      id={id}
      role="group"
      aria-label={title}
      className={`flex w-full drop-shadow-[0_2px_12px_var(--color-effect-drop-shadow-level-1)] ${LAYOUT[pointer]}`}
    >
      <Pointer pointer={pointer} />
      <div className="flex min-w-0 flex-1 flex-col gap-4xlarge rounded-xxxlarge bg-surface-default px-4xlarge pt-5xlarge pb-5xlarge">
        <div className="flex flex-col gap-large">
          <p
            className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
          >
            {region}
          </p>
          <Heading className="text-heading-6 text-text-default">
            {title}
          </Heading>
        </div>
        <hr className="-mb-px border-t border-border-default" />
        <ul className="flex flex-col gap-5xlarge">
          {companies.map((company) => (
            <li key={company.name} className="flex gap-xlarge">
              <span
                aria-hidden
                className="flex h-[1.75rem] w-[1.5rem] items-center justify-center"
              >
                <span className="size-[0.75rem] rounded-full bg-dark-indigo-500" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-xxlarge">
                <div className="flex items-center justify-between gap-xxxlarge">
                  <div className="flex min-w-0 flex-1 flex-col gap-large">
                    <p
                      className={`text-body-1-bold text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {company.name}
                    </p>
                    <p
                      className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {company.line}
                    </p>
                  </div>
                  <Button
                    kind="link"
                    variant="invert"
                    href={company.action.href}
                    locale={locale}
                    className="min-h-[1.625rem] shrink-0"
                    iconEnd={PlaceholderIcon}
                  >
                    {company.action.label}
                  </Button>
                </div>
                <ul className="flex flex-wrap gap-xlarge">
                  {company.products.map((product) => (
                    <li key={product} className={WHOLE_PIXEL_WIDTH}>
                      <Chip>{product}</Chip>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
