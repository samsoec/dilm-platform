import type { EntityContactsBlock } from "@dilm/shared-types";

import {
  ContactEntities,
  otherCompanies,
} from "@/components/sections/ContactEntities";

import type { BlockProps } from "./types";

export function EntityContactsSection({
  block,
  context,
}: BlockProps<EntityContactsBlock>) {
  return (
    <ContactEntities
      block={block}
      companies={otherCompanies(
        block,
        context.companies,
        context.currentCompanyId,
      )}
      locale={context.locale}
    />
  );
}
