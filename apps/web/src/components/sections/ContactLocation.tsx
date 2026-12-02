import type {
  LocationMapBlock,
  SiteCompany,
  SiteLocale,
} from "@dilm/shared-types";
import Image from "next/image";

import { MapLocationCard } from "@/components/cards/MapLocationCard";
import { MarkerIcon } from "@/components/icons";
import { mediaSrc, type MediaDoc } from "@/images/mediaImage";

export function ContactLocation({
  block,
  company,
  locale,
  image = null,
}: {
  block: LocationMapBlock;
  company: SiteCompany | null;
  locale: SiteLocale;
  image?: MediaDoc | null;
}) {
  if (company === null) return null;
  const { address } = company.brand;
  const url = company.profile.googleMapsUrl;
  const src = image === null ? null : mediaSrc(image);
  const action =
    block.linkLabel && url ? { label: block.linkLabel, href: url } : undefined;
  return (
    <section
      data-block="locationMap"
      className="relative isolate flex h-[35rem] items-center justify-center overflow-hidden bg-surface-brand-subtle px-4xlarge layout:px-none"
    >
      {image === null || src === null ? null : (
        <Image
          src={src}
          alt={image.alt}
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
      )}
      <div
        data-reveal
        className="flex w-full flex-col items-center gap-xlarge layout:w-[30rem] [--typography-heading-heading-6-size:1.25rem] [--typography-heading-heading-6-line-height:1.625rem] [--typography-body-body-2-size:1rem] [--typography-body-body-2-line-height:1.6rem] [--typography-action-action-1-size:1rem] [--typography-action-action-1-line-height:1.6rem]"
      >
        <MapLocationCard
          name={company.name}
          address={address ?? ""}
          action={action}
          locale={locale}
        />
        <MarkerIcon
          size={32}
          label={company.name}
          className="text-icon-invert"
        />
      </div>
    </section>
  );
}
