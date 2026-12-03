import type { JobDetailBlock } from "@dilm/shared-types";
import type { ReactNode } from "react";

import {
  Block,
  inlineChildren,
  rootChildren,
  type LexicalNode,
} from "../article/lexical";
import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { RichHeading } from "../shell/RichHeading";
import { SETTLED_HEIGHT } from "./RichTextArticle";

type Group = { heading: LexicalNode | null; nodes: LexicalNode[] };

export function groupJobBody(nodes: LexicalNode[]): Group[] {
  const groups: Group[] = [];
  for (const node of nodes) {
    if (node.type === "heading") {
      groups.push({ heading: node, nodes: [] });
    } else {
      const last = groups[groups.length - 1];
      if (last) last.nodes.push(node);
      else groups.push({ heading: null, nodes: [node] });
    }
  }
  return groups;
}

const LEVELS = ["h2", "h3", "h4"] as const;
type Level = (typeof LEVELS)[number];

function levelOf(node: LexicalNode): number {
  const level = Number(node.tag?.slice(1));
  return Number.isInteger(level) ? Math.min(4, Math.max(2, level)) : 3;
}

export function headingLevels(
  headings: LexicalNode[],
  hasTitle: boolean,
): Level[] {
  const levels = headings.map(levelOf);
  const shift = hasTitle || levels.length === 0 ? 0 : Math.min(...levels) - 2;
  return levels.map((level) => LEVELS[level - shift - 2] as Level);
}

export function JobAbout({
  heading,
  body,
  apply,
  form,
}: {
  heading: JobDetailBlock["heading"];
  body: unknown;
  apply: Pick<JobDetailBlock["form"], "eyebrow" | "title" | "description">;
  form: ReactNode;
}) {
  const groups = groupJobBody(rootChildren(body));
  const intro = groups[0]?.heading === null ? groups[0] : null;
  const sections = intro ? groups.slice(1) : groups;
  const levels = headingLevels(
    sections.flatMap((group) => (group.heading ? [group.heading] : [])),
    Boolean(heading.title),
  );
  let nextLevel = 0;
  const hasHeading = heading.eyebrow || heading.title || heading.description;
  return (
    <section
      data-block="jobDetail"
      data-section="about-role"
      className="bg-surface-page px-4xlarge pb-7xlarge pt-7xlarge layout:px-none layout:py-10xlarge"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:flex-row layout:items-start layout:justify-between">
        <div
          data-reveal
          className="flex flex-col gap-6xlarge layout:w-[35rem] layout:shrink-0"
        >
          {hasHeading || intro ? (
            <header className="flex flex-col gap-4xlarge layout:gap-5xlarge">
              {heading.eyebrow || heading.title ? (
                <div className="flex flex-col gap-xxxlarge layout:gap-4xlarge">
                  {heading.eyebrow ? (
                    <p
                      className={`text-caption-1 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {heading.eyebrow}
                    </p>
                  ) : null}
                  {heading.title ? (
                    <h2
                      className={`text-heading-3 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      <RichHeading root={heading.title.root} />
                    </h2>
                  ) : null}
                </div>
              ) : null}
              {heading.description ? (
                <p
                  className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {heading.description}
                </p>
              ) : null}
              {intro?.nodes.map((node, at) => (
                <Block key={at} node={node} />
              ))}
            </header>
          ) : null}
          {sections.map((group, index) => (
            <section
              key={index}
              className={`flex flex-col gap-4xlarge ${SETTLED_HEIGHT}`}
            >
              {group.heading
                ? (() => {
                    const Tag = levels[nextLevel++] ?? "h3";
                    return (
                      <Tag
                        className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                      >
                        {inlineChildren(group.heading)}
                      </Tag>
                    );
                  })()
                : null}
              {group.nodes.length > 0 ? (
                <div
                  className={`flex flex-col gap-xxxlarge [&_ol]:gap-none [&_ul]:gap-none ${SETTLED_HEIGHT}`}
                >
                  {group.nodes.map((node, at) => (
                    <Block key={at} node={node} />
                  ))}
                </div>
              ) : null}
            </section>
          ))}
        </div>
        <hr className="border-border-default layout:hidden" />
        <div
          data-reveal
          className="flex flex-col gap-5xlarge rounded-xxxlarge border border-border-default bg-surface-page p-4xlarge layout:w-[35rem] layout:shrink-0 layout:p-5xlarge"
        >
          {apply.eyebrow || apply.title || apply.description ? (
            <div className="flex flex-col gap-xxxlarge">
              {apply.eyebrow ? (
                <p
                  className={`text-caption-2 uppercase text-text-brand ${WHOLE_PIXEL_HEIGHT}`}
                >
                  {apply.eyebrow}
                </p>
              ) : null}
              {apply.title || apply.description ? (
                <div className="flex flex-col gap-xxlarge">
                  {apply.title ? (
                    <h3
                      className={`text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {apply.title}
                    </h3>
                  ) : null}
                  {apply.description ? (
                    <p
                      className={`text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
                    >
                      {apply.description}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
          {form}
        </div>
      </div>
    </section>
  );
}
