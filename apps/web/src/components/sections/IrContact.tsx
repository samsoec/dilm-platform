import type { IrContactBlock, SiteLocale } from "@dilm/shared-types";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { MailIcon, PhoneIcon } from "../icons";
import { ContactLinks, mailHref, telHref } from "./ContactLinks";
import { JobListingHeading } from "./JobListingHeading";

function phoneNumbers(phone: string): string[] {
  return phone
    .split(/\s+\/\s+/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export function IrContact({
  block,
  locale,
}: {
  block: IrContactBlock;
  locale: SiteLocale;
}) {
  const company = block.company?.trim();
  const address = block.address?.trim();
  const phones = phoneNumbers(block.phone ?? "");
  const email = block.email?.trim();
  const hasLinks = phones.length > 0 || Boolean(email);
  return (
    <div className="flex flex-col gap-6xlarge layout:gap-7xlarge">
      <div data-reveal className="empty:hidden">
        <JobListingHeading heading={block.heading} fullWidth />
      </div>
      {company || address || hasLinks ? (
        <div data-reveal className="flex flex-col gap-4xlarge">
          {company || address ? (
            <div className="flex flex-col gap-xlarge">
              {company ? (
                <h3
                  className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {company}
                </h3>
              ) : null}
              {address ? (
                <p
                  className={`text-body-2 text-text-subtle layout:whitespace-pre-line ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {address}
                </p>
              ) : null}
            </div>
          ) : null}
          {hasLinks ? (
            <div className="flex flex-col items-start gap-xxxlarge">
              <ContactLinks
                values={phones}
                href={telHref}
                icon={PhoneIcon}
                locale={locale}
              />
              <ContactLinks
                values={email ? [email] : []}
                href={mailHref}
                icon={MailIcon}
                locale={locale}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
