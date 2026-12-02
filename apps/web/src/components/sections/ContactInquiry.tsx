import type {
  ContactInquiryBlock,
  SiteCompany,
  SiteLocale,
} from "@dilm/shared-types";

import { Button } from "@/components/Button";
import { MailIcon, PhoneIcon } from "@/components/icons";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";
import type { ConsentRoot } from "./ConsentText";
import {
  ContactInquiryForm,
  type ContactInquiryFormProps,
} from "./ContactInquiryForm";

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function Details({
  company,
  locale,
}: {
  company: SiteCompany;
  locale: SiteLocale;
}) {
  const { address } = company.brand;
  const { phone, email } = company.contact;
  return (
    <div className="flex flex-col gap-4xlarge">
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
    </div>
  );
}

export function formProps(
  block: ContactInquiryBlock,
  locale: SiteLocale,
): ContactInquiryFormProps {
  const { form } = block;
  const copy = form.fields;
  return {
    locale,
    fields: copy,
    consentText: (form.consentText as ConsentRoot | null | undefined) ?? null,
    policyVersion: form.privacyPolicyVersion ?? "",
    submitLabel: form.submitLabel ?? "",
    successMessage: form.successMessage ?? "",
    errorMessage: form.errorMessage ?? "",
    messages: form.messages ?? {},
  };
}

export function ContactInquiry({
  block,
  company,
  locale,
  formOverride,
}: {
  block: ContactInquiryBlock;
  company: SiteCompany | null;
  locale: SiteLocale;
  formOverride?: Partial<ContactInquiryFormProps>;
}) {
  const { heading, form } = block;
  return (
    <section
      data-block="contactInquiry"
      className="bg-surface-page px-4xlarge pb-7xlarge pt-6xlarge layout:px-none layout:py-10xlarge"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:flex-row layout:items-start layout:justify-between">
        <div
          data-reveal
          className="flex flex-col gap-6xlarge layout:w-[35rem] layout:gap-8xlarge layout:py-5xlarge"
        >
          <div className="flex flex-col gap-4xlarge layout:gap-5xlarge">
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
            {heading.description ? (
              <p
                className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
              >
                {heading.description}
              </p>
            ) : null}
          </div>
          {company ? <Details company={company} locale={locale} /> : null}
        </div>
        <hr className="border-border-default layout:hidden" />
        <div
          data-reveal
          className="flex flex-col gap-5xlarge rounded-xxxlarge border border-border-default bg-surface-page p-4xlarge layout:w-[35rem] layout:p-5xlarge"
        >
          <div className="flex flex-col gap-xxxlarge layout:gap-5xlarge">
            {form.eyebrow ? (
              <p
                className={`text-caption-1 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
              >
                {form.eyebrow}
              </p>
            ) : null}
            <div className="flex flex-col gap-xxlarge">
              {form.title ? (
                <h3
                  className={`text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {form.title}
                </h3>
              ) : null}
              {form.description ? (
                <p
                  className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {form.description}
                </p>
              ) : null}
            </div>
          </div>
          <ContactInquiryForm {...formProps(block, locale)} {...formOverride} />
        </div>
      </div>
    </section>
  );
}
