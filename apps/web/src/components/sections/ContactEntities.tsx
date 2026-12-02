import type {
  EntityContactsBlock,
  SiteCompany,
  SiteLocale,
} from "@dilm/shared-types";
import Image from "next/image";

import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { MailIcon, PhoneIcon } from "@/components/icons";
import { mediaSrc } from "@/images/mediaImage";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";

import { telHref } from "./ContactInquiry";

export type ContactEntityExtras = {
  areas?: string[];
  visitLabel?: string;
};

export function otherCompanies(
  block: EntityContactsBlock,
  companies: Record<string, SiteCompany>,
  currentCompanyId: number | null,
): SiteCompany[] {
  const chosen = (block.entities ?? []).map((entity) =>
    typeof entity === "object" ? entity.id : entity,
  );
  const ids =
    chosen.length > 0 ? chosen : Object.values(companies).map((c) => c.id);
  return ids
    .filter((id) => id !== currentCompanyId)
    .map((id) => companies[String(id)])
    .filter((company): company is SiteCompany => company !== undefined);
}

function EntityCard({
  company,
  locale,
  extras,
}: {
  company: SiteCompany;
  locale: SiteLocale;
  extras: ContactEntityExtras;
}) {
  const { address, logoOnLight } = company.brand;
  const { phone, email } = company.contact;
  const logoSrc = logoOnLight === null ? null : mediaSrc(logoOnLight);
  const areas = extras.areas ?? [];
  return (
    <li
      data-reveal
      className="flex flex-col gap-5xlarge rounded-xxxlarge bg-surface-default p-4xlarge"
    >
      <div className="h-10xlarge overflow-hidden">
        {logoOnLight !== null && logoSrc !== null ? (
          <div className="-ml-[1.125rem] flex h-full w-[8.375rem] items-center justify-center">
            <Image
              src={logoSrc}
              alt={logoOnLight.alt}
              width={102}
              height={68}
              className="h-[4.25rem] w-[6.375rem] object-contain"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-xxxlarge">
        <div className="flex flex-col gap-xlarge">
          <h3
            className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {company.name}
          </h3>
          {address ? (
            <p
              className={`whitespace-pre-line text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
            >
              {address}
            </p>
          ) : null}
        </div>
        {areas.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-xlarge">
            {areas.map((area) => (
              <li key={area} className="flex">
                <Chip>{area}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {phone || email ? (
        <div className="flex flex-col items-start gap-xxxlarge">
          {phone ? (
            <Button
              kind="link"
              variant="invert"
              href={telHref(phone)}
              locale={locale}
              iconStart={PhoneIcon}
              className={`max-w-full ${WHOLE_PIXEL_HEIGHT}`}
            >
              {phone}
            </Button>
          ) : null}
          {email ? (
            <Button
              kind="link"
              variant="invert"
              href={`mailto:${email}`}
              locale={locale}
              iconStart={MailIcon}
              className={`max-w-full ${WHOLE_PIXEL_HEIGHT}`}
            >
              {email}
            </Button>
          ) : null}
        </div>
      ) : null}
      {extras.visitLabel ? (
        <Button
          kind="primary"
          href={`https://${company.domain}`}
          newTab
          locale={locale}
          className="self-start"
        >
          {extras.visitLabel}
        </Button>
      ) : null}
    </li>
  );
}

export function ContactEntities({
  block,
  companies,
  locale,
  extras = {},
}: {
  block: EntityContactsBlock;
  companies: SiteCompany[];
  locale: SiteLocale;
  extras?: Record<number, ContactEntityExtras>;
}) {
  if (companies.length === 0) return null;
  const { heading } = block;
  return (
    <section
      data-block="entityContacts"
      className="bg-surface-subtle px-4xlarge py-7xlarge layout:px-none layout:py-10xlarge"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:gap-8xlarge">
        <div
          data-reveal
          className={`flex flex-col ${heading.align === "left" ? "" : "text-center"}`}
        >
          <div className="flex flex-col">
            <div className="flex flex-col gap-xxxlarge layout:gap-4xlarge">
              {heading.eyebrow ? (
                <p
                  className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {heading.eyebrow}
                </p>
              ) : null}
              {heading.title ? (
                <h2
                  className={`text-heading-3 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                >
                  <RichHeading root={heading.title.root} />
                </h2>
              ) : null}
            </div>
          </div>
        </div>
        <ul className="grid grid-cols-1 gap-4xlarge layout:mx-px layout:grid-cols-2">
          {companies.map((company) => (
            <EntityCard
              key={company.id}
              company={company}
              locale={locale}
              extras={extras[company.id] ?? {}}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
