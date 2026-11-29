import type { BlockProps } from "./types";

export function StubBlock({ block, context }: BlockProps) {
  const anchor =
    "anchorId" in block && typeof block.anchorId === "string"
      ? block.anchorId
      : "";
  return (
    <section
      id={anchor || undefined}
      data-block={block.blockType}
      data-company={context.tenant}
    >
      {block.blockType}
      {anchor ? ` #${anchor}` : null}
    </section>
  );
}
