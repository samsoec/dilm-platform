import {
  Button,
  CMS_BUTTON_APPEARANCE,
  type ButtonAppearance,
} from "@/components/Button";
import { WHOLE_PIXEL_HEIGHT } from "@/components/classes";
import { SiteShell, type ShellData } from "@/components/SiteShell";
import type { NotFoundContent } from "@/rendering/notFoundContent";

export const NOT_FOUND_BUTTON_APPEARANCE: Record<
  NotFoundContent["message"]["buttons"][number]["style"],
  ButtonAppearance
> = {
  ...CMS_BUTTON_APPEARANCE,
  text: { kind: "tertiary", variant: "invert" },
};

export function NotFoundSection({ message, locale }: NotFoundContent) {
  return (
    <section
      data-block="notFound"
      data-section="content"
      className="bg-surface-page px-4xlarge pb-[2.5rem] pt-[8rem] layout:px-none layout:pb-[8rem] layout:pt-[11.25rem]"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col items-center gap-[2rem] text-center"
      >
        {message.code ? (
          <p
            data-slot="not-found-code"
            className={`text-heading-2 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {message.code}
          </p>
        ) : null}
        <div className="flex w-full flex-col items-center gap-[1rem]">
          <h1
            className={`w-full text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
          >
            {message.title}
          </h1>
          {message.description ? (
            <p
              className={`w-full max-w-[51.25rem] text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
            >
              {message.description}
            </p>
          ) : null}
        </div>
        <div className="flex flex-row items-center justify-center gap-[0.75rem]">
          {message.buttons.map(({ label, href, newTab, style }, index) =>
            label && href ? (
              <Button
                key={index}
                {...NOT_FOUND_BUTTON_APPEARANCE[style]}
                href={href}
                locale={locale}
                newTab={newTab}
              >
                {label}
              </Button>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}

export function NotFoundBody({
  message,
  locale,
  shell,
}: NotFoundContent & { shell?: ShellData }) {
  return (
    <SiteShell showContactBand={false} shell={shell}>
      <NotFoundSection message={message} locale={locale} />
    </SiteShell>
  );
}
