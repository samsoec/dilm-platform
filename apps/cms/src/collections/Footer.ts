import type { Condition, TextFieldSingleValidation, UIField } from "payload";

import { readMembersOrSite, superAdmins } from "../access";
import { navGroup } from "../admin/navGroups";
import { LIVE_DOCUMENT_CONTROLS } from "../admin/shell";
import {
  countedArray,
  localeBanner,
  ROW_LABELS,
  SAME_AS_EN_TAG,
  section,
  sectionJump,
  sourcedFrom,
  versionInfo,
  withSameAsEnTag,
} from "../fields/layoutEditor";
import {
  isItalicOnlyHeading,
  italicHeadingField,
} from "../fields/italicHeading";
import { link } from "../fields/link";
import { keepRowStructure, lockStructure } from "../fields/structure";
import { withUpdatedBy } from "../fields/updatedBy";
import { revalidateTenantLayout, siteRevalidator } from "../revalidation";
import { withTenantAccess } from "../tenancy";
import { collectionLabels } from "../admin/labels";
import { withMediaPicker } from "../fields/mediaPicker";

export const MAX_LINK_COLUMNS = 4;

export const MAX_COLUMN_LINKS = 8;

export const MAX_CTA_BUTTONS = 2;

export const BUTTON_STYLES = [
  ["primary", "Primary"],
  ["light", "Light"],
  ["text", "Text link"],
] as const;

export const COPYRIGHT_TOKENS = ["year", "legalName"] as const;

export { isItalicOnlyHeading };

const KNOWN_TOKENS = new Set<string>(COPYRIGHT_TOKENS);

export const isCopyrightTemplate: TextFieldSingleValidation = (value) => {
  if (!value) return true;
  const unknown = [...value.matchAll(/\{([^{}]*)\}/g)]
    .filter(([, token]) => !KNOWN_TOKENS.has(token ?? ""))
    .map(([placeholder]) => placeholder);
  if (unknown.length > 0) {
    return `${unknown[0]} isn't a placeholder. Use {year} or {legalName}.`;
  }
  return /[{}]/.test(value.replace(/\{[^{}]*\}/g, ""))
    ? "Close every placeholder: {year} or {legalName}."
    : true;
};

const sourceCard = (kind: "brand" | "contact"): UIField => ({
  name: `${kind}Source`,
  type: "ui",
  admin: {
    components: {
      Field: {
        path: "/admin/components/fields/FooterSourceCard#FooterSourceCard",
        clientProps: { kind },
      },
    },
  },
});

const ARRAY_NOTE = "/admin/components/fields/ArrayLimitNote#ArrayLimitNote";

const partOfEnabled: Condition = (_, siblingData) =>
  Boolean((siblingData as { enabled?: boolean } | undefined)?.enabled);

export const Footer = withTenantAccess(
  withUpdatedBy({
    slug: "footer",
    labels: collectionLabels("footer"),
    admin: {
      group: navGroup("layout"),
      components: { edit: LIVE_DOCUMENT_CONTROLS },
    },
    custom: { nav: { icon: "call_to_action", order: 2 } },
    access: {
      read: readMembersOrSite,
      delete: superAdmins,
    },
    versions: {
      drafts: false,
    },
    hooks: {
      beforeChange: [keepRowStructure],
      afterChange: [revalidateTenantLayout(siteRevalidator)],
    },
    fields: [
      localeBanner,
      sectionJump,
      versionInfo,
      sourcedFrom,
      ...lockStructure([
        ...section("contact-band", [
          {
            name: "ctaBand",
            label: false,
            type: "group",
            fields: [
              withSameAsEnTag({
                name: "eyebrow",
                type: "text",
                localized: true,
              }),
              italicHeadingField({ name: "heading" }),
              countedArray({
                name: "buttons",
                labels: { singular: "Button", plural: "Buttons" },
                type: "array",
                maxRows: MAX_CTA_BUTTONS,
                admin: { components: { RowLabel: ROW_LABELS.link } },
                fields: [
                  link({ required: true }),
                  {
                    name: "style",
                    type: "select",
                    required: true,
                    defaultValue: "primary",
                    options: BUTTON_STYLES.map(([value, label]) => ({
                      value,
                      label,
                    })),
                  },
                ],
              }),
              {
                ...link({ name: "primaryButton", label: "Primary button" }),
                admin: { hidden: true },
              },
              {
                ...link({ name: "secondaryButton", label: "Secondary button" }),
                admin: { hidden: true },
              },
            ],
          },
        ]),
        ...section("link-columns", [
          countedArray({
            name: "linkColumns",
            label: "Link columns",
            labels: { singular: "Link column", plural: "Link columns" },
            type: "array",
            maxRows: MAX_LINK_COLUMNS,
            admin: {
              description: "Drag to reorder.",
              className: "dil-column-cards",
              initCollapsed: true,
              components: {
                afterInput: [ARRAY_NOTE],
                RowLabel: {
                  path: ROW_LABELS.column,
                  clientProps: { maxLinks: MAX_COLUMN_LINKS },
                },
              },
            },
            fields: [
              withSameAsEnTag({
                name: "title",
                type: "text",
                localized: true,
                required: true,
              }),
              countedArray({
                name: "links",
                labels: { singular: "Link", plural: "Links" },
                type: "array",
                maxRows: MAX_COLUMN_LINKS,
                admin: { components: { RowLabel: ROW_LABELS.link } },
                fields: [link({ required: true })],
              }),
            ],
          }),
        ]),
        ...section("brand", [
          {
            name: "brand",
            label: "Brand column",
            type: "group",
            admin: {
              description:
                "The company logo comes from Company settings. The holding logo below is shown with the “Part of” label.",
            },
            fields: [
              sourceCard("brand"),
              withSameAsEnTag({
                name: "description",
                type: "textarea",
                localized: true,
              }),
            ],
          },
        ]),
        ...section("contact", [
          {
            name: "contact",
            label: "Contact & Location",
            type: "group",
            fields: [
              {
                name: "show",
                label: "Show Contact & Location",
                type: "checkbox",
                defaultValue: true,
                admin: {
                  className: "dil-switch",
                  description:
                    "Phone, email and address come from Company settings.",
                },
              },
              sourceCard("contact"),
            ],
          },
        ]),
        ...section("part-of", [
          {
            name: "partOf",
            label: false,
            type: "group",
            fields: [
              {
                name: "enabled",
                label: "Show the “Part of” block",
                type: "checkbox",
                defaultValue: false,
                admin: {
                  className: "dil-switch",
                  description:
                    "Hidden on the site. Turn on to show a parent-company logo.",
                },
              },
              withSameAsEnTag({
                name: "label",
                type: "text",
                localized: true,
                admin: { condition: partOfEnabled },
              }),
              withMediaPicker(
                {
                  name: "logo",
                  type: "upload",
                  relationTo: "media",
                  admin: { condition: partOfEnabled },
                },
                { chooseLabel: "Choose from Media…" },
              ),
              {
                ...link({ label: "Link · optional" }),
                admin: { condition: partOfEnabled },
              },
            ],
          },
        ]),
        ...section("copyright", [
          {
            name: "copyright",
            type: "text",
            localized: true,
            validate: isCopyrightTemplate,
            admin: {
              description:
                "Use {year} for the current year and {legalName} for the company's legal name from Company settings, e.g. Copyright © {year} {legalName}. All Rights Reserved.",
              components: {
                afterInput: [
                  SAME_AS_EN_TAG,
                  "/admin/components/fields/CopyrightPreview#CopyrightPreview",
                ],
              },
            },
          },
        ]),
      ]),
    ],
  }),
  { isGlobal: true },
);
