import type { Condition, TextFieldSingleValidation } from "payload";

import { readMembersOrSite, superAdmins } from "../access";
import { navGroup } from "../admin/navGroups";
import { LIVE_DOCUMENT_CONTROLS } from "../admin/shell";
import {
  countedArray,
  localeBanner,
  ROW_LABELS,
  sourcedFrom,
  validationSummary,
  versionInfo,
  withSameAsEnTag,
} from "../fields/layoutEditor";
import { buttonStyleField } from "../fields/buttonStyle";
import { link } from "../fields/link";
import { keepRowStructure, lockStructure } from "../fields/structure";
import { withUpdatedBy } from "../fields/updatedBy";
import { revalidateTenantLayout, siteRevalidator } from "../revalidation";
import { withTenantAccess } from "../tenancy";
import { collectionLabels } from "../admin/labels";

export const NAV_ITEM_TYPES = ["link", "dropdown"] as const;

type NavItemType = (typeof NAV_ITEM_TYPES)[number];

export const NAV_ITEM_TYPE_LABELS: Record<NavItemType, string> = {
  link: "Single link",
  dropdown: "Dropdown",
};

export const MAX_NAV_ITEMS = 8;

export const MAX_DROPDOWN_LINKS = 6;

const NAV_TYPE_FIELD = "/admin/components/fields/NavTypeField#NavTypeField";

const ARRAY_NOTE = "/admin/components/fields/ArrayLimitNote#ArrayLimitNote";

const isNavItem =
  (type: NavItemType): Condition =>
  (_, siblingData) =>
    ((siblingData as { type?: NavItemType } | undefined)?.type ?? "link") ===
    type;

const ctaEnabled: Condition = (_, siblingData) =>
  Boolean((siblingData as { enabled?: boolean } | undefined)?.enabled);

const requireDropdownLabel: TextFieldSingleValidation = (value) =>
  value ? true : "Add the dropdown's label.";

export const Header = withTenantAccess(
  withUpdatedBy({
    slug: "header",
    labels: collectionLabels("header"),
    admin: {
      group: navGroup("layout"),
      components: { edit: LIVE_DOCUMENT_CONTROLS },
    },
    custom: { nav: { icon: "web_asset", order: 1 } },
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
      validationSummary,
      versionInfo,
      sourcedFrom,
      ...lockStructure([
        countedArray({
          name: "navItems",
          label: "Menu items",
          labels: { singular: "Menu item", plural: "Menu items" },
          type: "array",
          maxRows: MAX_NAV_ITEMS,
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: ROW_LABELS.navItem,
              afterInput: [ARRAY_NOTE],
            },
          },
          fields: [
            {
              name: "type",
              label: "Type",
              type: "radio",
              required: true,
              defaultValue: "link",
              options: NAV_ITEM_TYPES.map((value) => ({
                value,
                label: NAV_ITEM_TYPE_LABELS[value],
              })),
              admin: {
                layout: "horizontal",
                className: "dil-segmented",
                components: { Field: NAV_TYPE_FIELD },
              },
            },
            {
              ...link({ required: true }),
              admin: { condition: isNavItem("link") },
            },
            withSameAsEnTag({
              name: "label",
              type: "text",
              localized: true,
              validate: requireDropdownLabel,
              admin: { condition: isNavItem("dropdown") },
            }),
            countedArray({
              name: "children",
              label: "Dropdown links",
              labels: { singular: "Dropdown link", plural: "Dropdown links" },
              type: "array",
              minRows: 1,
              maxRows: MAX_DROPDOWN_LINKS,
              required: true,
              admin: {
                condition: isNavItem("dropdown"),
                components: {
                  RowLabel: ROW_LABELS.link,
                  afterInput: [ARRAY_NOTE],
                },
              },
              fields: [link({ required: true })],
            }),
          ],
        }),
        {
          name: "showSearch",
          label: "Show search icon",
          type: "checkbox",
          defaultValue: false,
          admin: {
            position: "sidebar",
            className: "dil-switch",
            description:
              "Only shows the icon. Site search isn't available yet.",
          },
        },
        {
          name: "showLanguageSwitcher",
          label: "Show language switcher",
          type: "checkbox",
          defaultValue: true,
          admin: { position: "sidebar", className: "dil-switch" },
        },
        {
          name: "cta",
          label: "Call-to-action button",
          type: "group",
          admin: { position: "sidebar" },
          fields: [
            {
              name: "enabled",
              label: "Show the button",
              type: "checkbox",
              defaultValue: false,
              admin: {
                className: "dil-switch",
                description:
                  "Off: no button on the navbar. Turn on to set its text and link.",
              },
            },
            {
              ...link({ required: true }),
              admin: { condition: ctaEnabled },
            },
            buttonStyleField({ condition: ctaEnabled }),
          ],
        },
      ]),
    ],
  }),
  { isGlobal: true },
);
