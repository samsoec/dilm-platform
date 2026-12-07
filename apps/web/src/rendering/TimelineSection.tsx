import type { TimelineBlock } from "@dilm/shared-types";

import { Timeline } from "@/components/sections/Timeline";

import { StubBlock } from "./StubBlock";
import type { BlockProps } from "./types";

export function TimelineSection(props: BlockProps<TimelineBlock>) {
  // TODO(DILM-270): the summary variant is the Overview page's journey band
  if (props.block.variant !== "detailed") return <StubBlock {...props} />;
  return <Timeline block={props.block} />;
}
