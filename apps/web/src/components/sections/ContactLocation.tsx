import type { SiteCompany } from "@dilm/shared-types";

const EMBED_PREFIX = "https://www.google.com/maps/embed?pb=";

export function mapsEmbedSrc(value: string | null | undefined): string | null {
  const src = value?.trim();
  return src && src.startsWith(EMBED_PREFIX) && src.length > EMBED_PREFIX.length
    ? src
    : null;
}

export function ContactLocation({ company }: { company: SiteCompany | null }) {
  const src = mapsEmbedSrc(company?.profile.googleMapsEmbed);
  if (company === null || src === null) return null;
  return (
    <section data-block="locationMap" className="w-full">
      <iframe
        src={src}
        title={company.name}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="block h-[35rem] w-full border-0"
      />
    </section>
  );
}
