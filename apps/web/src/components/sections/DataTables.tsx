import type { DataTableBlock } from "@dilm/shared-types";
import { useId } from "react";

import { FOCUS_RING, WHOLE_PIXEL_HEIGHT } from "../classes";
import { JobListingHeading } from "./JobListingHeading";

type Table = DataTableBlock["tables"][number];

const LABEL_COLUMN_WIDTH = 250;
const FIGURE_COLUMN_WIDTH = 117;

const CELL =
  "h-[3.625rem] border border-border-default align-middle whitespace-pre-line break-words";
const REGULAR = `block font-[400] ${WHOLE_PIXEL_HEIGHT}`;
const MEDIUM = `block font-[500] ${WHOLE_PIXEL_HEIGHT}`;
const BOLD = `block font-[600] ${WHOLE_PIXEL_HEIGHT}`;
const REGULAR_PADDING = "px-[0.9375rem] py-[0.9375rem]";
const COMPACT_TEXT = "text-[0.875rem] leading-[1.4rem]";
const FRAME = "outline-1 -outline-offset-1 outline-border-default";

function widthOf(column: Table["columns"][number], index: number) {
  return (
    column.width ?? (index === 0 ? LABEL_COLUMN_WIDTH : FIGURE_COLUMN_WIDTH)
  );
}

function DataTable({ table, name }: { table: Table; name?: string }) {
  const id = useId();
  const { columns, rows, footer, compact, highlightLabels } = table;
  const widths = columns.map(widthOf);
  const total = widths.reduce((sum, width) => sum + width, 0);
  const text = compact ? COMPACT_TEXT : "text-body-2";
  const bodyPadding = compact
    ? "px-[0.6875rem] py-[0.3125rem]"
    : REGULAR_PADDING;
  const headPadding = compact
    ? "px-[0.6875rem] py-[0.9375rem]"
    : REGULAR_PADDING;
  const align = (index: number) =>
    columns[index]?.alignRight ? "text-right" : "text-left";

  const footerCells = footer?.footerCells ?? [];
  const hasFooter = Boolean(footer?.label) || footerCells.length > 0;
  const labelAt = Math.max(0, columns.length - 1 - footerCells.length);
  const corners = hasFooter ? "" : "rounded-xxxlarge";
  const desktopCorners = hasFooter ? "" : "layout:rounded-xxxlarge";

  return (
    <div data-reveal className="flex flex-col gap-4xlarge">
      {table.title ? (
        <h3
          id={id}
          className={`text-heading-6 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
        >
          {table.title}
        </h3>
      ) : null}
      <div
        role="region"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-labelledby={table.title ? id : undefined}
        aria-label={table.title ? undefined : name}
        data-bleed
        className={`overflow-x-auto max-layout:-mr-4xlarge ${desktopCorners} ${FOCUS_RING}`}
      >
        <div
          className={`w-max min-w-full overflow-clip ${corners} ${FRAME} outline-solid`}
        >
          <table
            aria-labelledby={table.title ? id : undefined}
            aria-label={table.title ? undefined : name}
            className="min-w-full table-fixed border-separate border-spacing-[0px]"
            style={{ width: total }}
          >
            <colgroup>
              {widths.map((width, index) => (
                <col
                  key={index}
                  className={
                    index === 0 && highlightLabels
                      ? "bg-surface-brand-subtle"
                      : undefined
                  }
                  style={{ width }}
                />
              ))}
            </colgroup>
            <thead>
              <tr>
                {columns.map((column, index) => {
                  const className = `${CELL} ${headPadding} ${text} bg-surface-brand-subtle text-text-default ${align(index)}`;
                  return column.header ? (
                    <th key={index} scope="col" className={className}>
                      <span className={BOLD}>{column.header}</span>
                    </th>
                  ) : (
                    <td key={index} className={className} />
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={row.id ?? rowIndex}>
                  <th
                    scope="row"
                    className={`${CELL} ${bodyPadding} ${text} ${align(0)} ${highlightLabels ? "bg-surface-brand-subtle text-text-default" : "text-text-subtle"}`}
                  >
                    <span className={highlightLabels ? BOLD : REGULAR}>
                      {row.label}
                    </span>
                  </th>
                  {columns.slice(1).map((_, index) => (
                    <td
                      key={index}
                      className={`${CELL} ${bodyPadding} ${text} text-text-subtle ${align(index + 1)}`}
                    >
                      <span className={REGULAR}>
                        {row.cells?.[index]?.value}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {hasFooter ? (
              <tfoot>
                <tr>
                  {columns.map((_, index) => {
                    const className = `${CELL} ${bodyPadding} ${text} bg-surface-brand-subtle text-text-default ${align(index)}`;
                    return index === labelAt && footer?.label ? (
                      <th key={index} scope="row" className={className}>
                        <span className={MEDIUM}>{footer.label}</span>
                      </th>
                    ) : (
                      <td key={index} className={className}>
                        <span className={MEDIUM}>
                          {footerCells[index - labelAt - 1]?.value ?? "\u00a0"}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      </div>
    </div>
  );
}

export function DataTables({ block }: { block: DataTableBlock }) {
  const name = block.heading.eyebrow ?? undefined;
  return (
    <div className="flex flex-col gap-[2rem] layout:gap-[2.5rem]">
      <div
        data-reveal
        className="empty:hidden max-layout:pr-4xlarge layout:[&_p]:max-w-full"
      >
        <JobListingHeading heading={block.heading} />
      </div>
      <div
        data-allow-clip
        className="flex flex-col gap-[2rem] max-layout:mr-4xlarge layout:gap-[2.5rem]"
      >
        {block.tables.map((table, index) => (
          <DataTable key={table.id ?? index} table={table} name={name} />
        ))}
      </div>
    </div>
  );
}
