import {
  isBlockInContext,
  templateBlockRecordTypes,
  wrongContextMessage,
} from "@dilm/shared-types";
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
        <div key={key} role="note" data-preview-warning={block.blockType}>
          {wrongContextMessage(templateBlockRecordTypes(block.blockType) ?? [])}
        </div>
      );
    }
    const Component = blockComponents[
      block.blockType
    ] as ComponentType<BlockProps>;
    return <Component key={key} block={block} context={context} />;
  });
}
