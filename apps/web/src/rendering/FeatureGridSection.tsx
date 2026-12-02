import type { FeatureGridBlock } from "@dilm/shared-types";

import { FeatureGrid } from "@/components/sections/FeatureGrid";

import type { BlockProps } from "./types";

export function FeatureGridSection({ block }: BlockProps<FeatureGridBlock>) {
  return <FeatureGrid block={block} />;
}
