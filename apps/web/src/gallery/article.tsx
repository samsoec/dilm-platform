import type { ArticleHeaderBlock, RichTextBlock } from "@dilm/shared-types";

import { ArticleHeader } from "@/components/sections/ArticleHeader";
import { RichTextArticle } from "@/components/sections/RichTextArticle";
import { routes } from "@/content/fixtures/duniakimia.en";

import type { GalleryEntry } from "./registry";

const layout = routes.find((route) => route.path === "/terms-and-conditions")
  ?.layout as { blockType: string }[] | undefined;

function blockOf<T>(blockType: string): T {
  const block = layout?.find((candidate) => candidate.blockType === blockType);
  if (!block) throw new Error(`no ${blockType} on /terms-and-conditions`);
  return block as unknown as T;
}

const header = blockOf<ArticleHeaderBlock>("articleHeader");
const article = blockOf<RichTextBlock>("richText");

export const articleEntries: GalleryEntry[] = [
  {
    id: "terms-and-conditions/terms/hero-detail-article",
    frame: "full",
    render: () => (
      <ArticleHeader
        block={{ ...header, metaLabel: "News & Updates" }}
        locale="en"
        crumbs={[{ label: "Detail PRoduct" }]}
      />
    ),
  },
  {
    id: "terms-and-conditions/terms/detail-article",
    frame: "full",
    render: () => <RichTextArticle block={article} />,
  },
];
