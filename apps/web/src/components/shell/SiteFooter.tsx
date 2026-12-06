import type {
  SiteBrand,
  SiteFooter as SiteFooterContent,
  SiteLink,
  TenantSlug,
} from "@dilm/shared-types";
import { Fragment, type ComponentType, type ReactNode } from "react";

import { getDictionary } from "@/i18n";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { LogoText } from "../brand/Logo";
import { MembershipImage } from "../brand/MembershipImage";
import { mailHref, telHref } from "../sections/ContactLinks";
import { AseanAustraliaMap } from "../map/AseanAustraliaMap";
import { Button, CMS_BUTTON_APPEARANCE } from "../Button";
import {
  BORDER_FAINT,
  FOCUS_RING_ON_DARK,
  WHOLE_PIXEL_HEIGHT,
} from "../classes";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  MarkerIcon,
  PhoneIcon,
  YoutubeIcon,
  type IconProps,
} from "../icons";

import { RichHeading } from "./RichHeading";

const SOCIAL_ICONS: Record<string, ComponentType<IconProps>> = {
  linkedin: LinkedinIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
};

const BAND_APPEARANCE = {
  ...CMS_BUTTON_APPEARANCE,
  text: { kind: "tertiary", variant: "default" },
} as const;

type Linked = SiteLink & { label: string; href: string };

function usable<T extends SiteLink>(link: T): link is T & Linked {
  return Boolean(link.label) && Boolean(link.href);
}

export function copyrightText(
  template: string | null,
  legalName: string | null,
  year = new Date().getFullYear(),
): string | null {
  if (!template) return null;
  return template
    .replaceAll("{year}", String(year))
    .replaceAll("{legalName}", legalName ?? "")
    .trim();
}

function Links({ locale, links }: { locale: Locale; links: SiteLink[] }) {
  return (
    <ul className="flex flex-col gap-xlarge">
      {links.filter(usable).map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <a
            href={siteHref(locale, link.href)}
            {...(link.newTab
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={`block text-body-3 text-text-invert/70 transition-interactive hover:text-text-invert hover:underline ${FOCUS_RING_ON_DARK}`}
          >
            <span className={`block ${WHOLE_PIXEL_HEIGHT}`}>{link.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function LinkGroup({
  locale,
  title,
  links,
  className = "",
}: {
  locale: Locale;
  title: string;
  links: SiteLink[];
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-xxxlarge ${className}`}>
      <h2 className={`text-heading-6 ${WHOLE_PIXEL_HEIGHT}`}>{title}</h2>
      <Links locale={locale} links={links} />
    </div>
  );
}

function ValueLinks({
  values,
  href,
}: {
  values: readonly string[];
  href: (value: string) => string;
}) {
  return values.map((value, index) => (
    <Fragment key={value}>
      {index > 0 ? " / " : null}
      <a href={href(value)} className="hover:underline">
        {value}
      </a>
    </Fragment>
  ));
}

function ContactRow({
  icon: RowIcon,
  label,
  children,
}: {
  icon: ComponentType<IconProps>;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-xxxlarge">
      <span className="flex h-[1.625rem] shrink-0 items-center">
        <RowIcon size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-body-2-bold ${WHOLE_PIXEL_HEIGHT}`}>{label}</p>
        <p className={`text-body-2 text-text-invert/70 ${WHOLE_PIXEL_HEIGHT}`}>
          {children}
        </p>
      </div>
    </div>
  );
}

function ContactBand({
  locale,
  band,
}: {
  locale: Locale;
  band: SiteFooterContent["ctaBand"];
}) {
  return (
    <div className="relative min-h-[15.375rem] overflow-hidden layout:min-h-[20.375rem]">
      <div
        aria-hidden="true"
        data-allow-overlap
        className="absolute opacity-10 left-[-14.36%] top-[-9.125rem] w-[128.7%] layout:left-[-14.6875%] layout:top-[-64.3125rem] layout:w-[129.375%]"
      >
        <AseanAustraliaMap />
      </div>
      <div className="relative mx-auto max-w-[75rem] px-4xlarge pb-6xlarge pt-7xlarge layout:px-none layout:pb-10xlarge layout:pt-10xlarge">
        <div className="flex flex-col items-center gap-6xlarge">
          <div className="flex w-full max-w-[50.9375rem] flex-col items-center gap-4xlarge text-center">
            {band.eyebrow ? (
              <p className={`w-full text-caption-1 ${WHOLE_PIXEL_HEIGHT}`}>
                {band.eyebrow}
              </p>
            ) : null}
            {band.heading ? (
              <h2 className="w-full text-heading-3">
                <RichHeading root={band.heading.root} />
              </h2>
            ) : null}
          </div>
          {band.buttons.length > 0 ? (
            <div className="flex items-center justify-center gap-xxlarge">
              {band.buttons.filter(usable).map((button) => (
                <Button
                  key={`${button.href}-${button.label}`}
                  href={button.href}
                  locale={locale}
                  newTab={button.newTab}
                  {...BAND_APPEARANCE[button.style ?? "primary"]}
                >
                  {button.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function SiteFooter({
  tenant,
  locale,
  footer,
  brand,
  withBand = true,
}: {
  tenant: TenantSlug;
  locale: Locale;
  footer: SiteFooterContent;
  brand: SiteBrand;
  withBand?: boolean;
}) {
  const dictionary = getDictionary(locale);
  const [first, ...rest] = footer.linkColumns;
  const showBand =
    withBand &&
    (footer.ctaBand.heading !== null || footer.ctaBand.buttons.length > 0);
  const copyright = copyrightText(footer.copyright, brand.legalName);
  const showContact =
    footer.contact.show &&
    Boolean(
      brand.phones.length > 0 || brand.emails.length > 0 || brand.address,
    );
  const socials = brand.socialLinks.filter(
    (social) => social.url && SOCIAL_ICONS[social.platform ?? ""],
  );
  const partOf = footer.partOf;
  return (
    <footer
      data-slot="site-footer"
      className="bg-surface-invert text-text-invert"
    >
      {showBand ? (
        <>
          <div data-slot="contact-band">
            <ContactBand locale={locale} band={footer.ctaBand} />
          </div>
          <div
            className={`-mb-[1px] mx-4xlarge h-none border-t ${BORDER_FAINT} layout:mx-none`}
          />
        </>
      ) : null}
      <div
        className={`mx-auto max-w-[75rem] px-4xlarge pb-10xlarge layout:px-none ${showBand ? "pt-6xlarge" : "pt-7xlarge"} layout:pt-10xlarge`}
      >
        <div className="flex flex-col gap-7xlarge">
          <div className="flex flex-col gap-7xlarge layout:flex-row layout:items-start layout:gap-none">
            <div className="mb-7xlarge flex flex-col gap-7xlarge layout:mb-none layout:mr-[5rem] layout:w-[20rem] layout:shrink-0">
              <div className="flex w-[17.5rem] flex-col self-center layout:self-start">
                <LogoText company={tenant} brand={brand} variant="invert" />
                {partOf?.label || partOf?.logo ? (
                  <div className="flex h-[2.25rem] items-center justify-center gap-xxlarge">
                    {partOf.label ? (
                      <span className="font-plex text-[0.9375rem] font-[600] leading-[1.4]">
                        {partOf.label}
                      </span>
                    ) : null}
                    <span className="block w-[6.5625rem]">
                      <MembershipImage media={partOf.logo} variant="variant2" />
                    </span>
                  </div>
                ) : null}
              </div>
              {footer.brand.description ? (
                <p
                  className={`text-center text-body-2 text-text-invert/70 layout:text-left ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {footer.brand.description}
                </p>
              ) : null}
            </div>
            <div className="contents layout:flex layout:w-[50rem] layout:items-start">
              {showContact ? (
                <div className="flex flex-col gap-xxxlarge layout:mr-7xlarge layout:w-[20rem] layout:shrink-0">
                  <h2 className={`text-heading-6 ${WHOLE_PIXEL_HEIGHT}`}>
                    {dictionary.footer.contactLocation}
                  </h2>
                  <div className="flex flex-col gap-xxxlarge">
                    {brand.phones.length > 0 ? (
                      <ContactRow
                        icon={PhoneIcon}
                        label={dictionary.footer.phone}
                      >
                        <ValueLinks values={brand.phones} href={telHref} />
                      </ContactRow>
                    ) : null}
                    {brand.emails.length > 0 ? (
                      <ContactRow
                        icon={MailIcon}
                        label={dictionary.footer.email}
                      >
                        <ValueLinks values={brand.emails} href={mailHref} />
                      </ContactRow>
                    ) : null}
                    {brand.address ? (
                      <ContactRow
                        icon={MarkerIcon}
                        label={dictionary.footer.address}
                      >
                        {brand.address}
                      </ContactRow>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="hidden layout:mr-7xlarge layout:block layout:w-[20rem] layout:shrink-0" />
              )}
              <div className="grid grid-cols-2 gap-x-4xlarge gap-y-7xlarge layout:contents">
                {first ? (
                  <LinkGroup
                    locale={locale}
                    title={first.title}
                    links={first.links}
                    className="layout:mr-7xlarge layout:w-[12.5rem] layout:shrink-0"
                  />
                ) : (
                  <div />
                )}
                <div className="flex flex-col gap-6xlarge layout:w-[12.5rem] layout:shrink-0">
                  {rest.map((column) => (
                    <LinkGroup
                      key={column.title}
                      locale={locale}
                      title={column.title}
                      links={column.links}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center gap-6xlarge layout:flex-row layout:items-start layout:justify-between">
            {copyright ? (
              <p
                className={`max-w-full text-center text-body-2 text-text-invert/70 layout:text-left ${WHOLE_PIXEL_HEIGHT}`}
              >
                {copyright}
              </p>
            ) : (
              <span />
            )}
            {socials.length > 0 ? (
              <ul
                aria-label={dictionary.footer.social}
                className="flex items-center gap-5xlarge"
              >
                {socials.map((social) => {
                  const Social = SOCIAL_ICONS[social.platform ?? ""]!;
                  const name =
                    dictionary.footer.socialNames[
                      social.platform as keyof typeof dictionary.footer.socialNames
                    ];
                  return (
                    <li key={social.platform}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={name}
                        className={`block h-[1.625rem] transition-interactive hover:opacity-80 ${FOCUS_RING_ON_DARK}`}
                      >
                        <Social size={24} />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
