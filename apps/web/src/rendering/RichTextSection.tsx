import type { RichTextBlock } from "@dilm/shared-types";

import { RichTextArticle } from "@/components/sections/RichTextArticle";

import type { BlockProps } from "./types";

export function RichTextSection({ block, context }: BlockProps<RichTextBlock>) {
  return <RichTextArticle block={block} locale={context.locale} />;
}
