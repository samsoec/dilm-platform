import type { SiteLocale } from "@dilm/shared-types";
import type { ReactNode } from "react";

import { siteHref } from "@/rendering/hrefs";

type Node = {
  type?: string;
  text?: string;
  format?: number;
  fields?: { url?: string; newTab?: boolean };
  children?: Node[];
};

export type ConsentRoot = { root: Node };

const LINK_SCHEME = /^(https?:\/\/|\/(?!\/))/i;

function inline(node: Node, key: number, locale: SiteLocale): ReactNode {
  if (node.type === "linebreak") return <br key={key} />;
  if (node.type === "link") {
    const url = node.fields?.url ?? "";
    const children = (node.children ?? []).map((child, at) =>
      inline(child, at, locale),
    );
    if (!LINK_SCHEME.test(url)) return <span key={key}>{children}</span>;
    return (
      <a
        key={key}
        href={siteHref(locale, url)}
        {...(node.fields?.newTab
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="text-text-action underline hover:text-text-action-hover"
      >
        {children}
      </a>
    );
  }
  if (typeof node.text !== "string") return null;
  return <span key={key}>{node.text}</span>;
}

export function ConsentText({
  root,
  locale,
}: {
  root: ConsentRoot;
  locale: SiteLocale;
}) {
  return (root.root.children ?? []).map((paragraph, at) => (
    <span key={at} className="block">
      {(paragraph.children ?? []).map((node, index) =>
        inline(node, index, locale),
      )}
    </span>
  ));
}
