import type { ComponentType } from "react";

import { Button } from "@/components/Button";
import type { IconProps } from "@/components/icons";
import type { SiteLocale } from "@dilm/shared-types";

import { WHOLE_PIXEL_HEIGHT } from "../classes";

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mailHref(email: string): string {
  return `mailto:${email}`;
}

export function ContactLinks({
  values,
  href,
  icon,
  locale,
}: {
  values: readonly string[];
  href: (value: string) => string;
  icon: ComponentType<IconProps>;
  locale: SiteLocale;
}) {
  if (values.length === 0) return null;
  const link = (value: string, first: boolean) => (
    <Button
      key={value}
      kind="link"
      variant="invert"
      href={href(value)}
      locale={locale}
      iconStart={first ? icon : undefined}
      className={`max-w-full ${WHOLE_PIXEL_HEIGHT}`}
    >
      {value}
    </Button>
  );
  if (values.length === 1) return link(values[0]!, true);
  return (
    <div className="flex max-w-full flex-wrap items-center gap-x-xlarge">
      {values.map((value, index) => (
        <span key={value} className="flex items-center gap-x-xlarge">
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          {link(value, index === 0)}
        </span>
      ))}
    </div>
  );
}
