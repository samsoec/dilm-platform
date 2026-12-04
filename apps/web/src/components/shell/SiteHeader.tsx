"use client";

import type {
  SiteBrand,
  SiteHeader as SiteHeaderContent,
  SiteLink,
  SiteSitemapEntry,
  TenantSlug,
} from "@dilm/shared-types";
import { useEffect, useId, useRef, useState } from "react";

import { getDictionary } from "@/i18n";
import { siteHref } from "@/rendering/hrefs";
import { LOCALES, type Locale } from "@/tenant/locales";

import { Flag } from "../brand/Flag";
import { LogoText } from "../brand/Logo";
import { Button, CMS_BUTTON_APPEARANCE } from "../Button";
import {
  BORDER_FAINT,
  FOCUS_RING,
  FOCUS_RING_ON_DARK,
  WHOLE_PIXEL_HEIGHT,
  WHOLE_PIXEL_WIDTH,
} from "../classes";
import { ChevronDownIcon, MenuListIcon, SearchIcon, XIcon } from "../icons";
import { LanguageSwitch, switchLocaleHref } from "../LanguageSwitch";
import { NavListItem } from "../NavListItem";
import { useModalFocus } from "../popups/useModalFocus";
import { useScrolled } from "./useScrolled";

export type HeaderVariant = "white" | "transparent";

export type SiteHeaderProps = {
  tenant: TenantSlug;
  locale: Locale;
  path: string;
  alternates?: SiteSitemapEntry["alternates"];
  header: SiteHeaderContent;
  brand: SiteBrand;
  variant?: HeaderVariant;
  openMenu?: number | null;
};

type Linked = SiteLink & { label: string; href: string };

function usable<T extends SiteLink>(link: T): link is T & Linked {
  return Boolean(link.label) && Boolean(link.href);
}

export function NavSubmenu({
  locale,
  links,
}: {
  locale: Locale;
  links: SiteLink[];
}) {
  return (
    <ul className="flex w-[15rem] flex-col gap-xlarge rounded-xxxlarge bg-surface-default p-xlarge [box-shadow:var(--shadow-level-1)]">
      {links.filter(usable).map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <NavListItem locale={locale} href={link.href} rounded>
            {link.label}
          </NavListItem>
        </li>
      ))}
    </ul>
  );
}

function Divider({ faded }: { faded: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`box-content h-[1.5rem] w-none shrink-0 -mr-[1px] border-l ${faded ? BORDER_FAINT : "border-border-default"}`}
    />
  );
}

function otherLocale(locale: Locale): Locale {
  return LOCALES.find((option) => option !== locale) ?? locale;
}

function DesktopNav({
  locale,
  header,
  ink,
  openMenu,
}: {
  locale: Locale;
  header: SiteHeaderContent;
  ink: string;
  openMenu: number | null;
}) {
  const [open, setOpen] = useState<number | null>(openMenu);
  const root = useRef<HTMLUListElement>(null);
  const idBase = useId();

  useEffect(() => {
    if (open === null) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
      const trigger = root.current?.querySelector<HTMLElement>(
        "[aria-expanded=true]",
      );
      trigger?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <ul
      ref={root}
      className="flex items-center gap-xlarge min-[90rem]:gap-xxxlarge min-[100rem]:gap-6xlarge"
    >
      {header.navItems.map((item, index) => {
        if (item.type === "link") {
          if (!usable(item.link)) return null;
          const { href, label, newTab } = item.link;
          return (
            <li key={`${href}-${label}`}>
              <a
                href={siteHref(locale, href)}
                {...(newTab
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={`block whitespace-nowrap text-body-2-bold transition-interactive hover:opacity-80 ${ink}`}
              >
                <span
                  className={`block ${WHOLE_PIXEL_HEIGHT} ${WHOLE_PIXEL_WIDTH}`}
                >
                  {label}
                </span>
              </a>
            </li>
          );
        }
        const links = item.links.filter(usable);
        if (!item.label || links.length === 0) return null;
        const shown = open === index;
        return (
          <li
            key={`${index}-${item.label}`}
            className="relative"
            onMouseEnter={() => setOpen(index)}
            onMouseLeave={() => setOpen(null)}
          >
            <button
              type="button"
              aria-expanded={shown}
              aria-controls={`${idBase}-${index}`}
              onClick={() => setOpen(shown ? null : index)}
              className={`flex cursor-pointer items-center gap-medium whitespace-nowrap text-body-2-bold transition-interactive hover:opacity-80 ${ink}`}
            >
              <span
                className={`block ${WHOLE_PIXEL_HEIGHT} ${WHOLE_PIXEL_WIDTH}`}
              >
                {item.label}
              </span>
              <ChevronDownIcon size={20} />
            </button>
            <div
              id={`${idBase}-${index}`}
              hidden={!shown}
              className="absolute left-none top-full z-40 pt-[2.4375rem]"
            >
              <NavSubmenu locale={locale} links={links} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SearchLink({
  locale,
  href,
  ink,
}: {
  locale: Locale;
  href: string;
  ink: string;
}) {
  return (
    <a
      href={siteHref(locale, href)}
      aria-label={getDictionary(locale).nav.search}
      className={`-m-xxlarge grid size-[2.75rem] place-items-center rounded-xlarge transition-interactive hover:opacity-80 ${ink} ${FOCUS_RING}`}
    >
      <SearchIcon size={20} />
    </a>
  );
}

function LocaleFlag({
  locale,
  path,
  alternates,
}: {
  locale: Locale;
  path: string;
  alternates?: SiteSitemapEntry["alternates"];
}) {
  const target = otherLocale(locale);
  const dictionary = getDictionary(locale);
  return (
    <a
      href={switchLocaleHref(path, target, alternates)}
      hrefLang={target}
      lang={target}
      aria-label={`${dictionary.nav.switchTo} ${dictionary.nav.languageNames[target]}`}
      className={`grid size-[2rem] shrink-0 place-items-center rounded-xlarge transition-interactive hover:opacity-80 ${FOCUS_RING}`}
    >
      <Flag country={locale === "id" ? "indonesia" : "english"} />
    </a>
  );
}

function MobileDrawer({
  locale,
  path,
  alternates,
  header,
}: Pick<SiteHeaderProps, "locale" | "path" | "alternates" | "header">) {
  const idBase = useId();
  const [expanded, setExpanded] = useState<number | null>(null);
  const dictionary = getDictionary(locale);
  const cta = header.cta && usable(header.cta) ? header.cta : null;
  return (
    <>
      <ul className="flex flex-col">
        {header.navItems.map((item, index) => {
          if (item.type === "link") {
            if (!usable(item.link)) return null;
            return (
              <li key={`${item.link.href}-${item.link.label}`}>
                <NavListItem locale={locale} href={item.link.href}>
                  {item.link.label}
                </NavListItem>
              </li>
            );
          }
          const links = item.links.filter(usable);
          if (!item.label || links.length === 0) return null;
          const shown = expanded === index;
          return (
            <li key={`${index}-${item.label}`}>
              <button
                type="button"
                aria-expanded={shown}
                aria-controls={`${idBase}-${index}`}
                onClick={() => setExpanded(shown ? null : index)}
                className={`flex w-full cursor-pointer items-center justify-between bg-surface-default px-xxxlarge py-xlarge text-left text-body-2 text-text-default transition-interactive hover:bg-information-100 hover:text-text-information ${FOCUS_RING}`}
              >
                <span>{item.label}</span>
                <ChevronDownIcon
                  size={20}
                  className={shown ? "rotate-180" : ""}
                />
              </button>
              <ul
                id={`${idBase}-${index}`}
                hidden={!shown}
                className="flex flex-col pl-xxxlarge"
              >
                {links.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <NavListItem locale={locale} href={link.href}>
                      {link.label}
                    </NavListItem>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-xxxlarge px-xxxlarge py-xxxlarge text-text-default">
        {header.showSearch && header.searchHref ? (
          <a
            href={siteHref(locale, header.searchHref)}
            className={`flex items-center gap-xlarge text-body-2 ${FOCUS_RING}`}
          >
            <SearchIcon size={20} />
            {dictionary.nav.search}
          </a>
        ) : null}
        {header.showLanguageSwitcher ? (
          <LanguageSwitch locale={locale} path={path} alternates={alternates} />
        ) : null}
        {cta ? (
          <Button
            href={cta.href}
            locale={locale}
            newTab={cta.newTab}
            {...CMS_BUTTON_APPEARANCE[
              cta.style === "text" ? "primary" : cta.style
            ]}
          >
            {cta.label}
          </Button>
        ) : null}
      </div>
    </>
  );
}

export function SiteHeader({
  tenant,
  locale,
  path,
  alternates,
  header,
  brand,
  variant = "white",
  openMenu = null,
}: SiteHeaderProps) {
  const [drawer, setDrawer] = useState(false);
  const scrolled = useScrolled(variant === "transparent");
  const transparent = variant === "transparent" && !scrolled && !drawer;
  const dictionary = getDictionary(locale);
  const wrapper = useModalFocus(drawer, () => setDrawer(false));

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(min-width: 80rem)");
    const onChange = () => {
      if (query.matches) setDrawer(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const ink = transparent ? "text-text-invert" : "text-text-default";
  const cta = header.cta && usable(header.cta) ? header.cta : null;
  const ctaAppearance = transparent
    ? ({ kind: "primary", variant: "invert" } as const)
    : CMS_BUTTON_APPEARANCE[
        cta?.style === "text" ? "primary" : (cta?.style ?? "primary")
      ];
  const search =
    header.showSearch && header.searchHref ? header.searchHref : null;
  const actions = [
    search ? (
      <SearchLink key="search" locale={locale} href={search} ink={ink} />
    ) : null,
    header.showLanguageSwitcher ? (
      <LocaleFlag
        key="flag"
        locale={locale}
        path={path}
        alternates={alternates}
      />
    ) : null,
    cta ? (
      <Button
        key="cta"
        href={cta.href}
        locale={locale}
        newTab={cta.newTab}
        {...ctaAppearance}
      >
        {cta.label}
      </Button>
    ) : null,
  ].filter((node) => node !== null);

  return (
    <div
      ref={wrapper}
      className={`fixed inset-x-none top-none z-30 transition-interactive ${
        transparent
          ? "bg-transparent"
          : "bg-surface-page layout:bg-surface-default"
      }`}
    >
      <div className="flex h-[3.5rem] items-center justify-between pl-medium pr-4xlarge layout:h-[6.5rem] layout:justify-start layout:pl-7xlarge layout:pr-[1.3125rem]">
        <a
          href={siteHref(locale, "/")}
          className={`relative block h-[3rem] w-[10.5rem] shrink-0 ${FOCUS_RING} min-[100rem]:h-[4.5rem] min-[100rem]:w-[15.75rem]`}
        >
          <LogoText
            company={tenant}
            brand={brand}
            variant={transparent ? "invert" : "default"}
            className="absolute left-none top-none origin-top-left scale-60 min-[100rem]:scale-90"
          />
        </a>
        <button
          type="button"
          aria-expanded={drawer}
          aria-label={drawer ? dictionary.nav.closeMenu : dictionary.nav.menu}
          onClick={() => setDrawer((value) => !value)}
          className={`-m-xxlarge grid size-[2.75rem] cursor-pointer place-items-center rounded-xlarge layout:hidden ${ink} ${transparent ? FOCUS_RING_ON_DARK : FOCUS_RING}`}
        >
          {drawer ? <XIcon size={20} /> : <MenuListIcon size={20} />}
        </button>
        <div className="hidden items-center gap-xxxlarge layout:ml-auto layout:flex min-[90rem]:gap-5xlarge min-[100rem]:gap-[3rem]">
          <nav aria-label={dictionary.nav.primary}>
            <DesktopNav
              locale={locale}
              header={header}
              ink={ink}
              openMenu={openMenu}
            />
          </nav>
          {actions.length > 0 ? (
            <div className="flex items-center gap-xxlarge min-[90rem]:gap-xxxlarge">
              {actions.flatMap((node) => [
                <Divider key={`d-${node.key}`} faded={transparent} />,
                node,
              ])}
            </div>
          ) : null}
        </div>
      </div>
      {drawer ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dictionary.nav.menu}
          className="absolute inset-x-none top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto bg-surface-default layout:hidden"
        >
          <MobileDrawer
            locale={locale}
            path={path}
            alternates={alternates}
            header={header}
          />
        </div>
      ) : null}
    </div>
  );
}
