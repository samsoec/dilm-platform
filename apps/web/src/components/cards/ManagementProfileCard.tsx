import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";

import { mediaSrc } from "@/images/mediaImage";

import { WHOLE_PIXEL_HEIGHT } from "../classes";

import type { CardHeadingLevel } from "./CardSurface";

export function ManagementProfileCard({
  photo,
  name,
  position,
  headingLevel = 3,
}: {
  photo: SiteMedia | null;
  name: string;
  position: string;
  headingLevel?: CardHeadingLevel;
}) {
  const Heading = `h${headingLevel}` as const;
  const photoSrc = photo === null ? null : mediaSrc(photo);
  return (
    <div className="flex w-full flex-col gap-4xlarge">
      <div className="relative aspect-[224/278] w-full overflow-hidden rounded-xxlarge bg-[#194585]">
        {photo !== null && photoSrc !== null ? (
          <Image
            src={photoSrc}
            alt={photo.alt}
            fill
            sizes="(min-width: 768px) 224px, 100vw"
            className="object-cover object-top"
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-medium">
        <Heading className="text-heading-6 text-text-default">{name}</Heading>
        <p
          className={`text-body-2 text-text-subtle opacity-70 ${WHOLE_PIXEL_HEIGHT}`}
        >
          {position}
        </p>
      </div>
    </div>
  );
}
