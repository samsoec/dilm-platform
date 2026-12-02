import type { Locale } from "@/tenant/locales";

import { Button } from "../Button";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { ArrowRightIcon } from "../icons";

export function ExploreCard({
  text,
  actionLabel,
  href,
  locale,
}: {
  text: string;
  actionLabel: string;
  href: string;
  locale: Locale;
}) {
  return (
    <div className="flex h-[calc(100%+0.5rem)] w-full flex-col justify-end gap-xxxlarge rounded-xxxlarge bg-surface-brand-subtle p-5xlarge">
      <p className={`text-body-2 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}>
        {text}
      </p>
      <Button
        kind="link"
        variant="invert"
        href={href}
        locale={locale}
        iconEnd={ArrowRightIcon}
        className={`w-fit ${WHOLE_PIXEL_HEIGHT}`}
      >
        {actionLabel}
      </Button>
    </div>
  );
}
