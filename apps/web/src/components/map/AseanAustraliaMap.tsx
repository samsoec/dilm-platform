import Image from "next/image";

export const ASEAN_AUSTRALIA_MAP_SRC = "/maps/asean-australia.svg";

export function AseanAustraliaMap({
  alt = "",
  className = "",
}: {
  alt?: string;
  className?: string;
}) {
  return (
    <Image
      src={ASEAN_AUSTRALIA_MAP_SRC}
      alt={alt}
      width={3342}
      height={3585}
      unoptimized
      className={`block h-auto w-full ${className}`}
    />
  );
}
