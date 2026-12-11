import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";

import { getDictionary } from "@/i18n";
import { mediaImageProps, type MediaDoc } from "@/images/mediaImage";
import { siteHref } from "@/rendering/hrefs";
import type { Locale } from "@/tenant/locales";

import {
  Block,
  isMediaNode,
  rootChildren,
  type LexicalNode,
} from "../article/lexical";
import { IconButton } from "../Button";
import { RelatedArticleItem } from "../cards/ContentCards";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { ArrowLeftIcon, ArrowRightIcon } from "../icons";
import { headingText, SETTLED_HEIGHT } from "./RichTextArticle";
import type { ListingHighlight } from "./PostListing";

type Group = {
  media: LexicalNode[];
  heading: LexicalNode | null;
  nodes: LexicalNode[];
};

export function groupPostBody(nodes: LexicalNode[]): Group[] {
  const groups: Group[] = [];
  const open = (): Group => {
    const last = groups[groups.length - 1];
    if (last) return last;
    const group: Group = { media: [], heading: null, nodes: [] };
    groups.push(group);
    return group;
  };
  const fresh = () => {
    groups.push({ media: [], heading: null, nodes: [] });
    return groups[groups.length - 1]!;
  };
  for (const node of nodes) {
    const last = groups[groups.length - 1];
    const bare = last && !last.heading && last.nodes.length === 0;
    if (isMediaNode(node)) {
      (last && bare ? last : fresh()).media.push(node);
    } else if (node.type === "heading" && node.tag === "h2") {
      (last && bare && last.media.length > 0 ? last : fresh()).heading = node;
    } else {
      open().nodes.push(node);
    }
  }
  return groups;
}

export type PostNeighbour = ListingHighlight & { label: string };

function Neighbour({
  item,
  side,
  locale,
}: {
  item: PostNeighbour;
  side: "previous" | "next";
  locale: Locale;
}) {
  const previous = side === "previous";
  const { nav } = getDictionary(locale);
  const name = item.label || (previous ? nav.previousPage : nav.nextPage);
  return (
    <div
      className={`flex w-full items-center gap-4xlarge layout:w-[30rem] ${previous ? "" : "ml-auto flex-row-reverse text-right"}`}
    >
      <IconButton
        href={item.href}
        locale={locale}
        icon={previous ? ArrowLeftIcon : ArrowRightIcon}
        label={`${name}: ${item.title}`}
      />
      <a
        href={siteHref(locale, item.href)}
        tabIndex={-1}
        aria-hidden
        className="flex min-w-0 flex-1 flex-col gap-xlarge"
      >
        {item.label ? (
          <span
            className={`text-caption-2 text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
          >
            {item.label}
          </span>
        ) : null}
        <span
          className={`line-clamp-2 text-body-1-bold text-text-default ${WHOLE_PIXEL_HEIGHT}`}
        >
          {item.title}
        </span>
        {item.date ? (
          <span
            className={`text-body-3 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            {item.date}
          </span>
        ) : null}
      </a>
    </div>
  );
}

export function PostArticle({
  locale,
  cover,
  body,
  highlightsTitle,
  highlights,
  previous,
  next,
}: {
  locale: Locale;
  cover: SiteMedia | null;
  body: unknown;
  highlightsTitle: string;
  highlights: ListingHighlight[];
  previous: PostNeighbour | null;
  next: PostNeighbour | null;
}) {
  const coverProps = cover ? mediaImageProps(cover as MediaDoc) : null;
  const groups = groupPostBody(rootChildren(body));
  return (
    <section
      data-block="postArticle"
      data-section="detail-article"
      className="bg-surface-page px-4xlarge py-7xlarge layout:px-none layout:pt-6xlarge layout:pb-10xlarge"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:gap-none"
      >
        <div className="flex flex-col gap-6xlarge layout:mb-10xlarge layout:gap-none">
          {coverProps ? (
            <Image
              {...coverProps}
              alt={coverProps.alt ?? ""}
              priority
              sizes="(min-width: 80rem) 1200px, 100vw"
              className="h-auto w-full rounded-xxxlarge"
            />
          ) : null}
          <div className="flex flex-col gap-6xlarge layout:flex-row layout:justify-between layout:gap-none">
            <div className="flex w-full min-w-0 flex-col gap-6xlarge layout:w-[47.5rem] layout:pt-7xlarge">
              {groups.map((group, index) => (
                <section
                  key={index}
                  className={`flex flex-col gap-xxxlarge layout:gap-5xlarge [&_img]:aspect-[350/233]! [&_img]:rounded-xxxlarge [&_img]:object-cover layout:[&_img]:aspect-[760/507]! ${SETTLED_HEIGHT}`}
                >
                  {group.media.map((node, at) => (
                    <Block key={`media-${at}`} node={node} />
                  ))}
                  {group.heading ? (
                    <h2
                      className={`text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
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
              ))}
            </div>
            {highlights.length > 0 ? (
              <>
                <hr className="-mb-px border-t border-border-default layout:hidden" />
                <aside className="flex w-full flex-col gap-5xlarge layout:w-[22.5rem] layout:shrink-0 layout:gap-7xlarge layout:self-start layout:pt-11xlarge">
                  {highlightsTitle ? (
                    <h2
                      className={`text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {highlightsTitle}
                    </h2>
                  ) : null}
                  <nav
                    aria-label={highlightsTitle || undefined}
                    className="flex flex-col gap-6xlarge"
                  >
                    {highlights.map((item, index) => (
                      <RelatedArticleItem
                        key={item.href}
                        {...item}
                        index={index + 1}
                        hugging
                        headingLevel={3}
                        locale={locale}
                      />
                    ))}
                  </nav>
                </aside>
              </>
            ) : null}
          </div>
        </div>
        {previous || next ? (
          <>
            <hr className="-mb-px border-t border-border-default layout:mb-[calc(5rem-1px)]" />
            <nav
              aria-label={getDictionary(locale).nav.pagination}
              className="flex flex-col gap-5xlarge layout:flex-row layout:justify-between layout:gap-none"
            >
              {previous ? (
                <Neighbour item={previous} side="previous" locale={locale} />
              ) : null}
              {next ? (
                <Neighbour item={next} side="next" locale={locale} />
              ) : null}
            </nav>
          </>
        ) : null}
      </div>
    </section>
  );
}
