import Image from "next/image";

import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

export type MembershipImageVariant = "default" | "variant2";

export function MembershipImage({
  media,
  variant = "default",
  className,
}: {
  media: MediaDoc | null;
  variant?: MembershipImageVariant;
  className?: string;
}) {
  const src = media === null ? null : mediaSrc(media);
  if (media === null || src === null) return null;
  const tone = variant === "variant2" ? "brightness-0 invert" : "";
  return (
    <Image
      src={src}
      alt={media.alt}
      width={762}
      height={261}
      className={`aspect-[762/261] h-auto w-[762px] max-w-full object-contain ${tone} ${className ?? ""}`}
    />
  );
}
