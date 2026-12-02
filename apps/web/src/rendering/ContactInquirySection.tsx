import type { ContactInquiryBlock } from "@dilm/shared-types";

import { ContactInquiry } from "@/components/sections/ContactInquiry";

import type { BlockProps } from "./types";

export function ContactInquirySection({
  block,
  context,
}: BlockProps<ContactInquiryBlock>) {
  const company =
    context.currentCompanyId === null
      ? null
      : (context.companies[String(context.currentCompanyId)] ?? null);
  return (
    <ContactInquiry block={block} company={company} locale={context.locale} />
  );
}
