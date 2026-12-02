import type { ReactNode } from "react";

type Node = {
  type?: string;
  text?: string;
  format?: number | string;
  children?: Node[];
};

const BOLD = 1;
const ITALIC = 2;

function inline(node: Node, key: number): ReactNode {
  if (node.type === "linebreak") return <br key={key} />;
  if (typeof node.text !== "string") return null;
  const format = typeof node.format === "number" ? node.format : 0;
  let out: ReactNode = node.text;
  if (format & BOLD) out = <strong key={key}>{out}</strong>;
  if (format & ITALIC) out = <em key={key}>{out}</em>;
  return <span key={key}>{out}</span>;
}

export function RichHeading({ root }: { root: unknown }) {
  const paragraphs = (root as Node | null)?.children ?? [];
  return (
    <>
      {paragraphs.flatMap((paragraph, at) =>
        (paragraph.children ?? []).map((node, index) =>
          inline(node, at * 1000 + index),
        ),
      )}
    </>
  );
}
