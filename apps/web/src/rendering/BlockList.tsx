import { isBlockInContext, previewOnlyMessage } from "@dilm/shared-types";
import type { ComponentType } from "react";

import { blockComponents } from "./blocks";
import type { Block, BlockProps, RenderContext } from "./types";

export function BlockList({
  layout,
  context,
}: {
  layout: Block[];
  context: RenderContext;
}) {
  return layout.map((block, index) => {
    const key = block.id ?? `${block.blockType}-${index}`;
    if (!isBlockInContext(block.blockType, context)) {
      if (!context.draft) return null;
      return (
        <div
          key={key}
          role="note"
          data-preview-warning={block.blockType}
          className="m-xxxlarge rounded-xlarge border-2 border-dashed border-border-warning bg-surface-warning p-xxxlarge text-body-3 text-text-default"
        >
          {previewOnlyMessage(block.blockType)}
        </div>
      );
    }
    const Component = blockComponents[
      block.blockType
    ] as ComponentType<BlockProps>;
    return <Component key={key} block={block} context={context} />;
  });
}
