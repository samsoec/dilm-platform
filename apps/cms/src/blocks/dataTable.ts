import type { ArrayField, Field, TextFieldSingleValidation } from "payload";

import { withSameAsEnTag } from "../fields/layoutEditor";
import { headingField, tableNamed } from "./factories";
import { sectionBlock } from "./sectionBlock";

export const MAX_DATA_TABLES = 6;

export const MAX_DATA_TABLE_COLUMNS = 7;

export const MAX_DATA_TABLE_ROWS = 40;

const cells = (name: string): ArrayField => ({
  name,
  type: "array",
  dbName: tableNamed(name === "cells" ? "cell" : "fcell"),
  minRows: 0,
  maxRows: MAX_DATA_TABLE_COLUMNS - 1,
  labels: { singular: "Cell", plural: "Cells" },
  admin: {
    description:
      "One cell per column after the row label, in the same order as the column headers.",
  },
  fields: [
    {
      name: "value",
      type: "textarea",
      required: true,
      admin: {
        description:
          'Plain text, shared by every language: "IDR 1,240", "7.1%", "—". Use a line break for a two-line value.',
      },
    },
  ],
});

const rowLabel: Field = withSameAsEnTag({
  name: "label",
  type: "textarea",
  required: true,
  localized: true,
});

export const validateColumnHeader: TextFieldSingleValidation = (
  value,
  { path },
) => {
  const index = Number(path?.[path.length - 2]);
  return index === 0 || Boolean(value?.trim()) || "This field is required.";
};

export const dataTable = sectionBlock({
  slug: "dataTable",
  interfaceName: "DataTableBlock",
  group: "Content",
  tableName: "dtbl",
  catalog: {
    name: "Data table",
    purpose:
      "A heading and one to six tables of figures, such as financial highlights, dividends, bonds, stocks or shareholders. Cells are plain text; an optional footer row shows a total.",
    figma: ["section/investor-content"],
    summary: "The heading's title, with the number of tables",
  },
  fields: [
    headingField({ align: "left" }),
    {
      name: "tables",
      type: "array",
      dbName: tableNamed("tbl"),
      required: true,
      minRows: 1,
      maxRows: MAX_DATA_TABLES,
      labels: { singular: "Table", plural: "Tables" },
      fields: [
        withSameAsEnTag({ name: "title", type: "text", localized: true }),
        {
          name: "highlightLabels",
          type: "checkbox",
          label: "Highlight the row labels",
          admin: { description: "Shades the first column and sets it bold." },
        },
        {
          name: "compact",
          type: "checkbox",
          label: "Smaller text",
          admin: { description: "For tables with long figures." },
        },
        {
          name: "columns",
          type: "array",
          dbName: tableNamed("col"),
          required: true,
          minRows: 2,
          maxRows: MAX_DATA_TABLE_COLUMNS,
          labels: { singular: "Column", plural: "Columns" },
          admin: {
            description:
              "The first column is the row label and may have a blank header; the others hold the figures.",
          },
          fields: [
            withSameAsEnTag({
              name: "header",
              type: "text",
              localized: true,
              validate: validateColumnHeader,
            }),
            {
              name: "width",
              type: "number",
              min: 60,
              max: 640,
              admin: {
                description:
                  "Optional, in pixels. Left empty, the first column is 250 and the others 117.",
              },
            },
            { name: "alignRight", type: "checkbox", label: "Align right" },
          ],
        },
        {
          name: "rows",
          type: "array",
          dbName: tableNamed("row"),
          required: true,
          minRows: 1,
          maxRows: MAX_DATA_TABLE_ROWS,
          labels: { singular: "Row", plural: "Rows" },
          fields: [rowLabel, cells("cells")],
        },
        {
          name: "footer",
          type: "group",
          label: "Footer row",
          admin: {
            description:
              'Optional, for example "Total". With fewer cells than the rows have, the figures stay on the right and the label moves next to them.',
          },
          fields: [
            withSameAsEnTag({ name: "label", type: "text", localized: true }),
            cells("footerCells"),
          ],
        },
      ],
    },
  ],
});
