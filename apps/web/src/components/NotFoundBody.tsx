import { Button, CMS_BUTTON_APPEARANCE } from "@/components/Button";
import { SiteShell, type ShellData } from "@/components/SiteShell";
import type { NotFoundContent } from "@/rendering/notFoundContent";

export function NotFoundBody({
  message,
  locale,
  shell,
}: NotFoundContent & { shell?: ShellData }) {
  return (
    <SiteShell showContactBand={false} shell={shell}>
      {message.code ? <p data-slot="not-found-code">{message.code}</p> : null}
      <h1>{message.title}</h1>
      {message.description ? <p>{message.description}</p> : null}
      {message.buttons.map(({ label, href, newTab, style }, index) =>
        label && href ? (
          <Button
            key={index}
            {...CMS_BUTTON_APPEARANCE[style]}
            href={href}
            locale={locale}
            newTab={newTab}
          >
            {label}
          </Button>
        ) : null,
      )}
    </SiteShell>
  );
}
