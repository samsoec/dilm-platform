import { HERO_ATTRIBUTE_KEYS, type HeroRecordType } from "@dilm/shared-types";
import type { Field } from "payload";

import { withSameAsEnTag } from "../fields/layoutEditor";
import { sectionBlock } from "./sectionBlock";

export const HERO_ATTRIBUTE_LABELS: Record<
  (typeof HERO_ATTRIBUTE_KEYS)[number],
  string
> = {
  formula: "Chemical formula",
  casNumber: "CAS number",
  totalVariants: "Total variants",
  classification: "Classification",
  keyApplications: "Key applications",
  supportingProducts: "Supporting products",
  industriesServed: "Industries served",
  department: "Department",
  experience: "Experience",
  jobType: "Job type",
  location: "Location",
  postedDate: "Posted date",
  category: "Category",
  publishedDate: "Published date",
};

export const HERO_ATTRIBUTE_OWNERS: Record<
  (typeof HERO_ATTRIBUTE_KEYS)[number],
  HeroRecordType
> = {
  formula: "product",
  casNumber: "product",
  totalVariants: "product",
  classification: "product",
  keyApplications: "solution",
  supportingProducts: "solution",
  industriesServed: "solution",
  department: "job",
  experience: "job",
  jobType: "job",
  location: "job",
  postedDate: "job",
  category: "post",
  publishedDate: "post",
};

export function showsFactLabel(
  key: (typeof HERO_ATTRIBUTE_KEYS)[number],
  data: { recordType?: string | null } | undefined,
): boolean {
  return !data?.recordType || data.recordType === HERO_ATTRIBUTE_OWNERS[key];
}

const metaLabelFields: Field[] = HERO_ATTRIBUTE_KEYS.map((key) =>
  withSameAsEnTag({
    name: key,
    label: HERO_ATTRIBUTE_LABELS[key],
    type: "text",
    localized: true,
    admin: { condition: (data) => showsFactLabel(key, data) },
  }),
);

export const recordHero = sectionBlock({
  slug: "recordHero",
  interfaceName: "RecordHeroBlock",
  group: "Template",
  tableName: "rhero",
  recordTypes: ["product", "solution", "job", "post"],
  catalog: {
    name: "Record hero",
    purpose:
      "The top of a product, solution, job or post page: breadcrumb, title, summary and a row of facts. Title, summary and facts come from each record. Set only the labels.",
    figma: [
      "section/hero-products",
      "section/hero-detail-solution",
      "section/hero-detail-career",
      "section/hero-detail-article",
    ],
    summary: "The breadcrumb's last label",
  },
  fields: [
    withSameAsEnTag({
      name: "currentLabel",
      label: "Last breadcrumb",
      type: "text",
      localized: true,
      admin: {
        description:
          "The last crumb, for example Detail Product. The first crumb is the record's list page; on posts it is the Publication page.",
      },
    }),
    {
      name: "metaLabels",
      label: "Fact labels",
      type: "group",
      admin: {
        description:
          "One label for each fact in the row. This template shows the facts of its own record type.",
      },
      fields: metaLabelFields,
    },
  ],
});
