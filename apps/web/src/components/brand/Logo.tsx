import {
  TENANT_NAMES,
  type SiteBrand,
  type TenantSlug,
} from "@dilm/shared-types";
import Image from "next/image";

import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

import { wordmarkPaths } from "./wordmarkPaths";

export type LogoVariant = "default" | "invert";

export type LogoProps = {
  company: TenantSlug;
  brand: Pick<SiteBrand, "logoOnLight" | "logoOnDark">;
  variant?: LogoVariant;
  className?: string;
};

type Box = [x: number, y: number, width: number, height: number];

const layouts: Record<
  TenantSlug,
  {
    mark: Box;
    lockupMark: Box;
    wordmark: Box;
    fill: Record<LogoVariant, string>;
  }
> = {
  indoacid: {
    mark: [39, 8, 55, 64],
    lockupMark: [30, 8, 55, 64],
    wordmark: [97, 27, 152, 40],
    fill: { default: "#373895", invert: "#f5f5f5" },
  },
  duniakimia: {
    mark: [16, 6, 102, 68],
    lockupMark: [21, 6, 102, 68],
    wordmark: [136, 21, 123, 40],
    fill: { default: "#292c7b", invert: "#f5f5f5" },
  },
  likutelaga: {
    mark: [18, 10, 99, 60],
    lockupMark: [45, 10, 99, 60],
    wordmark: [156, 26, 77, 40],
    fill: { default: "#3a53a4", invert: "#f1f5f6" },
  },
};

function markMedia(
  brand: LogoProps["brand"],
  variant: LogoVariant,
): MediaDoc | null {
  return variant === "invert" ? brand.logoOnDark : brand.logoOnLight;
}

function Mark({
  media,
  box: [x, y, width, height],
  alt,
}: {
  media: MediaDoc;
  box: Box;
  alt: string;
}) {
  const src = mediaSrc(media);
  if (src === null) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="eager"
      className="absolute object-contain"
      style={{ left: x, top: y, width, height, maxWidth: "none" }}
    />
  );
}

export function Logo({
  company,
  brand,
  variant = "default",
  className,
}: LogoProps) {
  const media = markMedia(brand, variant);
  if (media === null || mediaSrc(media) === null) return null;
  return (
    <span
      className={`relative block h-[80px] w-[134px] shrink-0 ${className ?? ""}`}
    >
      <Mark
        media={media}
        box={layouts[company].mark}
        alt={TENANT_NAMES[company]}
      />
    </span>
  );
}

export function LogoText({
  company,
  brand,
  variant = "default",
  className,
}: LogoProps) {
  const media = markMedia(brand, variant);
  const { lockupMark, wordmark, fill } = layouts[company];
  const [x, y, width, height] = wordmark;
  return (
    <span
      role="img"
      aria-label={TENANT_NAMES[company]}
      className={`relative block h-[80px] w-[280px] shrink-0 ${className ?? ""}`}
    >
      {media === null ? null : <Mark media={media} box={lockupMark} alt="" />}
      <svg
        viewBox={wordmark.join(" ")}
        width={width}
        height={height}
        fill={fill[variant]}
        aria-hidden="true"
        focusable="false"
        className="absolute"
        style={{ left: x, top: y }}
      >
        <path d={wordmarkPaths[company]} />
      </svg>
    </span>
  );
}
