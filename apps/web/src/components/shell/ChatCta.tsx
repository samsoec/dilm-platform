import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import { FOCUS_RING, WHOLE_PIXEL_WIDTH } from "../classes";
import { WhatsappIcon } from "../icons";

export function ChatCta({ locale, href }: { locale: Locale; href: string }) {
  if (!/^https?:\/\//i.test(href)) return null;
  const dictionary = getDictionary(locale);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dictionary.nav.chatOnWhatsapp}
      className={`inline-flex h-8xlarge items-center gap-xlarge rounded-full bg-[#20b038] px-xxxlarge text-[1rem] font-[600] leading-[1.6rem] text-text-invert transition-interactive hover:brightness-90 ${FOCUS_RING}`}
    >
      <WhatsappIcon size={20} />
      <span className={WHOLE_PIXEL_WIDTH}>{dictionary.nav.chatUs}</span>
    </a>
  );
}
