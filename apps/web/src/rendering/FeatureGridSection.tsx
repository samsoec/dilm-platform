import type { ButtonStyle, FeatureGridBlock } from "@dilm/shared-types";

import {
  Button,
  CMS_BUTTON_APPEARANCE,
  type ButtonAppearance,
} from "@/components/Button";
import { FeatureGrid } from "@/components/sections/FeatureGrid";

import { buttonHref } from "./listingCards";
import type { BlockProps } from "./types";

function appearance(style: ButtonStyle, onImage: boolean): ButtonAppearance {
  if (onImage && style === "text") {
    return { kind: "tertiary", variant: "default" };
  }
  return CMS_BUTTON_APPEARANCE[style];
}

export function FeatureGridSection({
  block,
  context,
}: BlockProps<FeatureGridBlock>) {
  const onImage = block.appearance.background === "image";
  const actions = (block.footerButtons ?? []).flatMap((button, index) => {
    const href = buttonHref(button.link, context.links);
    if (!href) return [];
    return [
      <Button
        key={button.id ?? index}
        {...appearance(button.style, onImage)}
        locale={context.locale}
        href={href}
        newTab={button.link.newTab ?? false}
      >
        {button.link.label}
      </Button>,
    ];
  });
  return <FeatureGrid block={block} actions={actions} />;
}
