import type { IrContactBlock } from "@dilm/shared-types";

import { IrContact } from "@/components/sections/IrContact";

import type { BlockProps } from "./types";

export function IrContactSection({
  block,
  context,
}: BlockProps<IrContactBlock>) {
  return (
    <section data-block="irContact" data-company={context.tenant}>
      <IrContact block={block} locale={context.locale} />
    </section>
  );
}
