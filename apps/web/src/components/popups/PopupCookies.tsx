import type { ReactNode } from "react";

import { Button } from "../Button";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { CookiesIcon } from "../icons";

export function PopupCookies({
  title,
  description,
  acceptLabel,
  rejectLabel,
  onAccept,
  onReject,
}: {
  title: string;
  description: ReactNode;
  acceptLabel: string;
  rejectLabel: string;
  onAccept?: () => void;
  onReject?: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label={title}
      className="@container w-full max-w-[63.75rem]"
    >
      <div className="flex flex-col gap-4xlarge rounded-xxxlarge bg-surface-default [box-shadow:var(--shadow-level-1)] p-4xlarge @min-[48rem]:flex-row @min-[48rem]:items-start @min-[48rem]:justify-between @min-[48rem]:gap-7xlarge">
        <div className="flex min-w-0 items-start gap-xxlarge">
          <div className="h-[1.8125rem] shrink-0 pt-[0.1875rem]">
            <CookiesIcon size={24} />
          </div>
          <div className="flex min-w-0 flex-col gap-medium">
            <p
              className={`text-body-1-bold text-text-default ${WHOLE_PIXEL_HEIGHT}`}
            >
              {title}
            </p>
            <div
              className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT} [&_a]:text-text-action [&_a]:font-semibold [&_a]:underline`}
            >
              {description}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-xxlarge @min-[48rem]:mt-[1.1875rem]">
          <Button kind="primary" onClick={onAccept}>
            {acceptLabel}
          </Button>
          <Button kind="tertiary" variant="invert" onClick={onReject}>
            {rejectLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
