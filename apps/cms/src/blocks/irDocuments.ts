import { IR_DOCUMENT_TYPE_OPTIONS } from "../irDocumentTypes";
import { withSameAsEnTag } from "../fields/layoutEditor";
import { headingField } from "./factories";
import { sectionBlock } from "./sectionBlock";

export const MAX_IR_PAGE_SIZE = 50;

export const irDocuments = sectionBlock({
  slug: "irDocuments",
  interfaceName: "IrDocumentsBlock",
  group: "Records",
  tableName: "ird",
  catalog: {
    name: "Investor documents",
    purpose:
      "The company's published investor documents, newest first, a page at a time, as a list of publication cards or a grid of report-download cards with type sub-tabs.",
    figma: ["section/investor-content"],
    summary:
      "The heading's title, with the layout and the document types shown",
  },
  fields: [
    headingField({ align: "left" }),
    {
      name: "layout",
      type: "select",
      required: true,
      defaultValue: "list",
      options: [
        { value: "list", label: "List (publication cards)" },
        { value: "grid", label: "Grid (report-download cards with sub-tabs)" },
      ],
    },
    {
      name: "documentTypes",
      type: "select",
      hasMany: true,
      options: IR_DOCUMENT_TYPE_OPTIONS.map(({ value, label }) => ({
        value,
        label,
      })),
      admin: {
        description:
          "Leave empty to show every type. In the grid layout the order chosen here sets the sub-tab order, and empty means every Reports type.",
      },
    },
    {
      name: "pageSize",
      type: "number",
      min: 1,
      max: MAX_IR_PAGE_SIZE,
      admin: {
        step: 1,
        description:
          "How many documents show per page. Leave empty for 5 in the list and 12 in the grid.",
      },
    },
    {
      name: "emptyState",
      label: "No documents yet",
      type: "group",
      admin: {
        description:
          "Shown when the list, or the active grid sub-tab, has no documents. Leave the title empty to show nothing.",
      },
      fields: [
        withSameAsEnTag({
          name: "title",
          label: "Title",
          type: "text",
          localized: true,
        }),
        withSameAsEnTag({
          name: "description",
          label: "Description",
          type: "textarea",
          localized: true,
        }),
      ],
    },
  ],
});
