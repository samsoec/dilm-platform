import type { SiteMenuItem, SiteRouteContext } from "@dilm/shared-types";

import { TabbedFrame } from "@/components/TabbedFrame";

import { BlockList } from "./BlockList";
import { isHeroBlock } from "./headerVariant";
import type { Block, RenderContext } from "./types";

export function PageBody({
  layout,
  context,
  siblings = [],
  tabs,
}: {
  layout: Block[];
  context: RenderContext;
  siblings?: SiteMenuItem[];
  tabs?: SiteRouteContext["tabs"];
}) {
  if (!tabs || siblings.length === 0) {
    return <BlockList layout={layout} context={context} />;
  }
  const heroes = layout[0] && isHeroBlock(layout[0]) ? 1 : 0;
  return (
    <>
      {heroes ? (
        <div data-section="hero">
          <BlockList layout={layout.slice(0, heroes)} context={context} />
        </div>
      ) : null}
      <TabbedFrame locale={context.locale} label={tabs.label} items={siblings}>
        <BlockList layout={layout.slice(heroes)} context={context} />
      </TabbedFrame>
    </>
  );
}
