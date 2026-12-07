import type { SiteMenuItem, SiteRouteContext } from "@dilm/shared-types";

import { SectionMenu } from "@/components/SectionMenu";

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
      <div
        data-section="investor-content"
        className="bg-surface-subtle px-4xlarge py-7xlarge layout:pt-none layout:pb-10xlarge"
      >
        <div className="mx-auto flex max-w-[75rem] flex-col gap-6xlarge layout:flex-row layout:items-start layout:gap-10xlarge">
          <div
            data-reveal
            className="min-w-none layout:w-[17.8125rem] layout:pt-11xlarge"
          >
            <SectionMenu
              locale={context.locale}
              label={tabs.label}
              items={siblings}
            />
          </div>
          <div className="min-w-none layout:flex-1 layout:pt-11xlarge">
            <BlockList layout={layout.slice(heroes)} context={context} />
          </div>
        </div>
      </div>
    </>
  );
}
