import type { DataTableBlock } from "@dilm/shared-types";

import { DataTables } from "@/components/sections/DataTables";

import type { BlockProps } from "./types";

export function DataTableSection({
  block,
  context,
}: BlockProps<DataTableBlock>) {
  return (
    <section data-block="dataTable" data-company={context.tenant}>
      <DataTables block={block} />
    </section>
  );
}
