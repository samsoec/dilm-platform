import type { RichTextBlock } from "@dilm/shared-types";

import { RichTextArticle } from "@/components/sections/RichTextArticle";

import type { BlockProps } from "./types";

export function RichTextSection({ block }: BlockProps<RichTextBlock>) {
  return <RichTextArticle block={block} />;
}
