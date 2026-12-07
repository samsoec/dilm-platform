import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";
import type { ReactNode } from "react";

import { mediaSrc } from "@/images/mediaImage";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { FOCUS_RING } from "../classes";

const ACTIVE = "lift:scale-110";

export function CardLink({
  href,
  locale,
  lifted = false,
  file = false,
  className,
  children,
}: {
  href: string;
  locale: Locale;
  lifted?: boolean;
  file?: boolean;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={file ? href : siteHref(locale, href)}
      target={file ? "_blank" : undefined}
      rel={file ? "noopener" : undefined}
      data-lifted={lifted ? "" : undefined}
      className={`group relative block w-full rounded-xxxlarge ${FOCUS_RING} ${className}`}
    >
      {children}
    </a>
  );
}

export function CardPhoto({
  photo,
  sizes,
  className = "absolute inset-[0]",
  fill = "",
  still = false,
  zoom = ACTIVE,
}: {
  photo: SiteMedia | null;
  sizes: string;
  className?: string;
  fill?: string;
  still?: boolean;
  zoom?: string;
}) {
  const src = photo === null ? null : mediaSrc(photo);
  return (
    <div
      className={`${className} ${fill} transition-interactive ${still ? "" : zoom}`}
    >
      {photo !== null && src !== null ? (
        <Image
          src={src}
          alt={photo.alt}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : null}
    </div>
  );
}

export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid grid-rows-[0fr] lift:grid-rows-[1fr] ${className}`}>
      <div className="invisible min-h-0 overflow-hidden lift:visible">
        {children}
      </div>
    </div>
  );
}
