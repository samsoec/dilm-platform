"use client";

import { useId, useState, type ReactNode } from "react";

import { FOCUS_RING, WHOLE_PIXEL_HEIGHT } from "./classes";
import { ChevronDownIcon, ChevronUpIcon } from "./icons";

export function FaqItem({
  title,
  headingLevel = 3,
  defaultOpen = false,
  aside,
  children,
}: {
  title: string;
  headingLevel?: 2 | 3 | 4;
  defaultOpen?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const Heading = `h${headingLevel}` as const;
  const Chevron = open ? ChevronUpIcon : ChevronDownIcon;
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-xxxlarge">
      <div className="relative col-span-full grid grid-cols-subgrid">
        <Heading className="text-body-2 text-text-default">
          <button
            type="button"
            id={`${id}-title`}
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            onClick={() => setOpen(!open)}
            className={`block w-full cursor-pointer text-left after:absolute after:inset-none ${WHOLE_PIXEL_HEIGHT} ${FOCUS_RING}`}
          >
            {title}
          </button>
        </Heading>
        <div className="flex items-center gap-xxlarge">
          {aside ? <div className="relative z-10 flex">{aside}</div> : null}
          <Chevron size={20} />
        </div>
      </div>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-title`}
        className={`grid transition-[grid-template-rows,visibility] duration-(--motion-crossfade-duration) ease-standard ${
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-xlarge">
            <div
              className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
