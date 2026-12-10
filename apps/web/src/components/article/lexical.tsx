import Image from "next/image";
import type { ReactNode } from "react";

import { videoEmbedUrl } from "@dilm/shared-types";

import {
  documentHref,
  mediaImageProps,
  type MediaDoc,
} from "@/images/mediaImage";

export type LexicalNode = {
  type?: string;
  tag?: string;
  text?: string;
  format?: number | string;
  listType?: string;
  headerState?: number;
  colSpan?: number;
  rowSpan?: number;
  fields?: {
    url?: string;
    newTab?: boolean;
    id?: string;
    blockType?: string;
    image?: unknown;
    caption?: string;
    document?: unknown;
  };
  value?: unknown;
  children?: LexicalNode[];
};

const BOLD = 1;
const ITALIC = 2;

export const BODY_CLASS = "text-body-2 text-text-subtle";

const SAFE_HREF = /^(https?:|mailto:|tel:|\/(?!\/)|#)/i;

export function rootChildren(body: unknown): LexicalNode[] {
  const root = (body as { root?: LexicalNode } | null | undefined)?.root;
  return Array.isArray(root?.children) ? root.children : [];
}

export function plainText(node: LexicalNode): string {
  if (typeof node.text === "string") return node.text;
  return (node.children ?? []).map(plainText).join("");
}

function inline(node: LexicalNode, key: number): ReactNode {
  if (node.type === "linebreak") return <br key={key} />;
  if (node.type === "link" || node.type === "autolink") {
    const url = node.fields?.url ?? "";
    const content = inlineChildren(node);
    if (!SAFE_HREF.test(url)) return <span key={key}>{content}</span>;
    const newTab = node.fields?.newTab === true;
    return (
      <a
        key={key}
        href={url}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="text-text-action underline underline-offset-2"
      >
        {content}
      </a>
    );
  }
  if (typeof node.text !== "string") return null;
  const format = typeof node.format === "number" ? node.format : 0;
  let out: ReactNode = node.text;
  if (format & BOLD) out = <strong key={key}>{out}</strong>;
  if (format & ITALIC) out = <em key={key}>{out}</em>;
  return <span key={key}>{out}</span>;
}

export function inlineChildren(node: LexicalNode): ReactNode[] {
  return (node.children ?? []).map((child, index) => inline(child, index));
}

function List({ node }: { node: LexicalNode }) {
  const ordered = node.listType === "number";
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={`${BODY_CLASS} flex flex-col gap-xlarge pl-5xlarge ${ordered ? "list-decimal" : "list-disc"}`}
    >
      {(node.children ?? []).map((item, index) => (
        <li key={index}>
          {(item.children ?? []).map((child, at) =>
            child.type === "list" ? (
              <List key={at} node={child} />
            ) : (
              inline(child, at)
            ),
          )}
        </li>
      ))}
    </Tag>
  );
}

function Table({ node }: { node: LexicalNode }) {
  return (
    <div className="overflow-x-auto">
      <table className={`${BODY_CLASS} w-full border-collapse`}>
        <tbody>
          {(node.children ?? []).map((row, at) => (
            <tr key={at}>
              {(row.children ?? []).map((cell, index) => {
                const Cell = (cell.headerState ?? 0) > 0 ? "th" : "td";
                return (
                  <Cell
                    key={index}
                    colSpan={
                      cell.colSpan && cell.colSpan > 1
                        ? cell.colSpan
                        : undefined
                    }
                    rowSpan={
                      cell.rowSpan && cell.rowSpan > 1
                        ? cell.rowSpan
                        : undefined
                    }
                    className={`border border-border-default px-xxxlarge py-xxlarge text-left align-top ${Cell === "th" ? "text-text-default" : ""}`}
                  >
                    {(cell.children ?? []).map((paragraph, key) => (
                      <p key={key}>{inlineChildren(paragraph)}</p>
                    ))}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Upload({ node }: { node: LexicalNode }) {
  const props =
    typeof node.value === "object" && node.value !== null
      ? mediaImageProps(node.value as MediaDoc)
      : null;
  if (props === null) return null;
  return (
    <Image
      {...props}
      sizes="(min-width: 80rem) 760px, 100vw"
      className="h-auto w-full rounded-xlarge"
    />
  );
}

export const MEDIA_BLOCK_TYPES = ["image", "video", "attachment"];

export function isMediaNode(node: LexicalNode): boolean {
  if (node.type === "upload") return true;
  return (
    node.type === "block" &&
    MEDIA_BLOCK_TYPES.includes(node.fields?.blockType ?? "")
  );
}

function BodyImage({ media, caption }: { media: unknown; caption?: string }) {
  const props =
    typeof media === "object" && media !== null
      ? mediaImageProps(media as MediaDoc)
      : null;
  if (props === null) return null;
  const image = (
    <Image
      {...props}
      sizes="(min-width: 80rem) 760px, 100vw"
      className="h-auto w-full rounded-xlarge"
    />
  );
  if (!caption) return image;
  return (
    <figure className="flex flex-col gap-xlarge">
      {image}
      <figcaption className="text-body-3 text-text-subtle">
        {caption}
      </figcaption>
    </figure>
  );
}

function BodyVideo({ url, caption }: { url?: string; caption?: string }) {
  const src = videoEmbedUrl(url);
  if (!src) return null;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-xxxlarge">
      <iframe
        src={src}
        title={caption || "Video"}
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-full w-full border-0"
      />
    </div>
  );
}

function BodyAttachment({ document }: { document: unknown }) {
  if (typeof document !== "object" || document === null) return null;
  const doc = document as { filename?: string | null; title?: string | null };
  if (!doc.filename) return null;
  return (
    <a
      href={documentHref(doc.filename)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${BODY_CLASS} text-text-action underline underline-offset-2`}
    >
      {doc.title || doc.filename}
    </a>
  );
}

function MediaBlock({ node }: { node: LexicalNode }) {
  const fields = node.fields ?? {};
  switch (fields.blockType) {
    case "image":
      return <BodyImage media={fields.image} caption={fields.caption} />;
    case "video":
      return <BodyVideo url={fields.url} caption={fields.caption} />;
    case "attachment":
      return <BodyAttachment document={fields.document} />;
    default:
      return null;
  }
}

export function Block({ node }: { node: LexicalNode }) {
  switch (node.type) {
    case "paragraph": {
      const content = inlineChildren(node);
      if (plainText(node).trim() === "" && node.children?.length === 0) {
        return null;
      }
      return <p className={BODY_CLASS}>{content}</p>;
    }
    case "heading": {
      const content = inlineChildren(node);
      return node.tag === "h4" ? (
        <h4 className="text-body-2-bold text-text-default">{content}</h4>
      ) : (
        <h3 className="text-body-1-bold text-text-default">{content}</h3>
      );
    }
    case "list":
      return <List node={node} />;
    case "quote":
      return (
        <blockquote
          className={`${BODY_CLASS} border-l-2 border-border-default pl-xxxlarge italic`}
        >
          {inlineChildren(node)}
        </blockquote>
      );
    case "upload":
      return <Upload node={node} />;
    case "block":
      return <MediaBlock node={node} />;
    case "table":
      return <Table node={node} />;
    default:
      return null;
  }
}
