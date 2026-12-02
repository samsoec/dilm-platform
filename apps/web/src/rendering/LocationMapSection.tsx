import type { LocationMapBlock } from "@dilm/shared-types";

import { ContactLocation } from "@/components/sections/ContactLocation";

import type { BlockProps } from "./types";

export function LocationMapSection({
  block,
  context,
}: BlockProps<LocationMapBlock>) {
  const entity =
    typeof block.entity === "object" && block.entity !== null
      ? block.entity.id
      : block.entity;
  const id = entity ?? context.currentCompanyId;
  const company = id == null ? null : (context.companies[String(id)] ?? null);
  return (
    <ContactLocation block={block} company={company} locale={context.locale} />
  );
}
