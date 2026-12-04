import type {
  SiteLayoutContent,
  SiteSitemapEntry,
  TenantSlug,
} from "@dilm/shared-types";
import type { ReactNode } from "react";

import type { Locale } from "@/tenant/locales";

import { ChatCta } from "./shell/ChatCta";
import { SiteFooter } from "./shell/SiteFooter";
import { SiteHeader, type HeaderVariant } from "./shell/SiteHeader";

export const MAIN_ID = "main-content";

export type ShellData = {
  tenant: TenantSlug;
  locale: Locale;
  path: string;
  alternates?: SiteSitemapEntry["alternates"];
  layout: SiteLayoutContent;
};

export function SiteShell({
  children,
  showContactBand = true,
  shell,
  headerVariant = "white",
  navbarSpacer = false,
}: {
  children: ReactNode;
  showContactBand?: boolean;
  shell?: ShellData;
  headerVariant?: HeaderVariant;
  navbarSpacer?: boolean;
}) {
  return (
    <>
      {shell ? (
        <header data-slot="site-header">
          <SiteHeader
            tenant={shell.tenant}
            locale={shell.locale}
            path={shell.path}
            alternates={shell.alternates}
            header={shell.layout.header}
            brand={shell.layout.brand}
            variant={headerVariant}
          />
        </header>
      ) : (
        <header data-slot="site-header" />
      )}
      {navbarSpacer ? (
        <div aria-hidden="true" className="h-[3.5rem] layout:h-[6.5rem]" />
      ) : null}
      <main id={MAIN_ID} tabIndex={-1}>
        {children}
      </main>
      {shell ? (
        <>
          <SiteFooter
            tenant={shell.tenant}
            locale={shell.locale}
            footer={shell.layout.footer}
            brand={shell.layout.brand}
            withBand={showContactBand}
          />
          {shell.layout.brand.waLink &&
          /^https?:\/\//i.test(shell.layout.brand.waLink) ? (
            <div
              data-shell-overlay
              className="fixed bottom-4xlarge right-4xlarge z-40"
            >
              <ChatCta locale={shell.locale} href={shell.layout.brand.waLink} />
            </div>
          ) : null}
        </>
      ) : (
        <footer data-slot="site-footer" />
      )}
    </>
  );
}
