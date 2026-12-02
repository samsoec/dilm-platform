import type { RichTextBlock } from "@dilm/shared-types";

import { getDictionary } from "@/i18n";
import type { Locale } from "@/tenant/locales";

import {
  Block,
  plainText,
  rootChildren,
  type LexicalNode,
} from "../article/lexical";
import { TableOfContents, type TocItem } from "../article/TableOfContents";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";

export const SETTLED_HEIGHT = "h-[calc-size(auto,round(up,size-0.1px,1px))]";

type Group = { heading: LexicalNode | null; nodes: LexicalNode[] };

export function groupBySection(nodes: LexicalNode[]): Group[] {
  const groups: Group[] = [];
  for (const node of nodes) {
    if (node.type === "heading" && node.tag === "h2") {
      groups.push({ heading: node, nodes: [] });
    } else {
      const last = groups[groups.length - 1];
      if (last) last.nodes.push(node);
      else groups.push({ heading: null, nodes: [node] });
    }
  }
  return groups;
}

export function tocItems(block: RichTextBlock): TocItem[] {
  if (block.showTableOfContents !== true || !block.tocAnchors) return [];
  try {
    const parsed: unknown = JSON.parse(block.tocAnchors);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is TocItem =>
        typeof entry?.text === "string" && typeof entry?.anchor === "string",
    );
  } catch {
    return [];
  }
}

export function headingText(node: LexicalNode): string {
  return plainText(node).trim();
}

export function RichTextArticle({
  block,
  locale = "en",
}: {
  block: RichTextBlock;
  locale?: Locale;
}) {
  const items = tocItems(block);
  const groups = groupBySection(rootChildren(block.body));
  if (groups.length === 0) return null;
  const anchors = new Map<number, string>();
  let next = 0;
  groups.forEach((group, index) => {
    if (!group.heading) return;
    const text = headingText(group.heading);
    if (text === "") return;
    const entry = items[next];
    if (entry && entry.text === text) anchors.set(index, entry.anchor);
    next += 1;
  });
  const { eyebrow, title, description } = block.heading;
  return (
    <section
      data-block="richText"
      data-section="detail-article"
      className="bg-surface-page px-4xlarge pb-7xlarge pt-7xlarge layout:px-none layout:pb-10xlarge layout:pt-6xlarge"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col layout:flex-row layout:justify-between"
      >
        <div className="flex w-full flex-col gap-6xlarge layout:max-w-[47.5rem] layout:pt-7xlarge">
          {eyebrow || title || description ? (
            <header className="flex flex-col gap-xxxlarge">
              {eyebrow ? (
                <p
                  className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {eyebrow}
                </p>
              ) : null}
              {title ? (
                <h2
                  className={`text-heading-2 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                >
                  <RichHeading root={title.root} />
                </h2>
              ) : null}
              {description ? (
                <p className="text-body-1 text-text-subtle">{description}</p>
              ) : null}
            </header>
          ) : null}
          {groups.map((group, index) => {
            const id = anchors.get(index);
            return (
              <section
                key={index}
                className={`flex flex-col gap-xxxlarge layout:gap-5xlarge ${SETTLED_HEIGHT}`}
              >
                {group.heading ? (
                  <h2
                    id={id}
                    className={`scroll-mt-9xlarge text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                  >
                    {headingText(group.heading)}
                  </h2>
                ) : null}
                {group.nodes.length > 0 ? (
                  <div
                    className={`flex flex-col gap-(--typography-body-body-2-paragraph-spacing) ${SETTLED_HEIGHT}`}
                  >
                    {group.nodes.map((node, at) => (
                      <Block key={at} node={node} />
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
        {items.length > 0 ? (
          <aside className="hidden w-[22.5rem] shrink-0 self-start pt-[8rem] layout:sticky layout:top-none layout:block">
            <TableOfContents
              title={block.tocTitle}
              label={getDictionary(locale).nav.onThisPage}
              items={items}
            />
          </aside>
        ) : null}
      </div>
    </section>
  );
}
