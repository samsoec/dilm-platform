import { getDictionary } from "@/i18n";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import { FOCUS_RING, FOCUS_RING_ON_DARK, WHOLE_PIXEL_WIDTH } from "./classes";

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
  tone = "invert",
}: {
  locale: Locale;
  items: Crumb[];
  tone?: "invert" | "default";
}) {
  const dark = tone === "invert";
  return (
    <nav aria-label={getDictionary(locale).nav.breadcrumb}>
      <ol
        className={`flex flex-wrap gap-x-xlarge text-caption-1 ${dark ? "text-text-invert" : "text-text-default"}`}
      >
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
                  className={
                    current
                      ? undefined
                      : dark
                        ? "opacity-70"
                        : "text-text-subtle"
                  }
                >
                  <Tracked>{label}</Tracked>
                </span>
              ) : (
                <a
                  href={siteHref(locale, href)}
                  className={`transition-interactive ${dark ? `opacity-70 hover:opacity-100 focus-visible:opacity-100 ${FOCUS_RING_ON_DARK}` : `text-text-subtle hover:text-text-default focus-visible:text-text-default ${FOCUS_RING}`}`}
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
