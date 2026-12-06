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
  const companies = otherCompanies(
    block,
    context.companies,
    context.currentCompanyId,
  );
  const label = block.visitLabel?.trim() ?? "";
  const extras = Object.fromEntries(
    companies.map((company) => [
      company.id,
      {
        areas: company.profile.regions,
        visitLabel: label ? label.replaceAll("{company}", company.name) : "",
      },
    ]),
  );
  return (
    <ContactEntities
      block={block}
      companies={companies}
      locale={context.locale}
      extras={extras}
    />
  );
}
