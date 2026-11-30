import { getDictionary } from "@/i18n";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { WHOLE_PIXEL_WIDTH } from "./classes";

export type Crumb = { label: string; href?: string };

function Tracked({ children }: { children: string }) {
  return (
    <span
      data-allow-clip
      className={`block max-w-full overflow-hidden ${WHOLE_PIXEL_WIDTH}`}
    >
      <span className="mr-negative-small block">{children}</span>
    </span>
  );
}

export function Breadcrumb({
  locale,
  items,
}: {
  locale: Locale;
  items: Crumb[];
}) {
  return (
    <nav aria-label={getDictionary(locale).nav.breadcrumb}>
      <ol className="flex flex-wrap gap-x-xlarge text-caption-1 text-text-invert">
        {items.map(({ label, href }, index) => {
          const current = index === items.length - 1;
          return (
            <li key={`${index}-${label}`} className="flex gap-xlarge">
              {index > 0 ? (
                <span aria-hidden="true">
                  <Tracked>/</Tracked>
                </span>
              ) : null}
              {current || href === undefined ? (
                <span
                  aria-current={current ? "page" : undefined}
                  className={current ? undefined : "opacity-70"}
                >
                  <Tracked>{label}</Tracked>
                </span>
              ) : (
                <a
                  href={siteHref(locale, href)}
                  className="opacity-70 transition-interactive hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-surface-default"
                >
                  <Tracked>{label}</Tracked>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
