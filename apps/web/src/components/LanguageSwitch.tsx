import type { SiteSitemapEntry } from "@dilm/shared-types";

import { getDictionary, localizedHref } from "@/i18n";
import { isLocale, LOCALES, type Locale } from "@/tenant/locales";

import { GlobeIcon } from "./icons";

export function switchLocaleHref(
  path: string,
  locale: Locale,
  alternates?: SiteSitemapEntry["alternates"],
): string {
  const alternate = alternates?.[locale];
  if (alternate !== undefined) return localizedHref(locale, alternate);
  const segments = path.split("/").filter(Boolean);
  if (isLocale(segments[0] ?? "")) segments.shift();
  return localizedHref(locale, segments.join("/"));
}

export function LanguageSwitch({
  locale,
  path,
  alternates,
}: {
  locale: Locale;
  path: string;
  // TODO(DILM-231): the navbar supplies the current page's alternates.
  alternates?: SiteSitemapEntry["alternates"];
}) {
  return (
    <nav
      aria-label={getDictionary(locale).nav.language}
      className="flex items-center gap-xlarge text-action-2"
    >
      <GlobeIcon size={20} />
      <ul className="flex gap-xlarge">
        {LOCALES.map((option) => (
          <li key={option}>
            <a
              href={switchLocaleHref(path, option, alternates)}
              hrefLang={option}
              lang={option}
              aria-current={option === locale ? "true" : undefined}
              className={`uppercase transition-interactive focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-current ${
                option === locale
                  ? "underline underline-offset-(--spacing-medium)"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              {option}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
