import { headingField } from "./factories";
import { sectionBlock } from "./sectionBlock";

export const irContact = sectionBlock({
  slug: "irContact",
  interfaceName: "IrContactBlock",
  group: "Content",
  tableName: "irc",
  catalog: {
    name: "Investor relations contact",
    purpose:
      "The investor relations team's own contact details: a heading, the company name, a multi-line address, a phone number and an email address. Phone and email show as links.",
    figma: ["section/investor-contact"],
    summary: "The heading's title, with the company name",
  },
  fields: [
    headingField({ align: "left" }),
    {
      name: "company",
      label: "Company name",
      type: "text",
      required: true,
      admin: { description: "Shown above the address." },
    },
    {
      name: "address",
      type: "textarea",
      required: true,
      admin: {
        description:
          "Use a new line wherever the address should break. Line breaks apply on desktop only; on mobile the address flows as one paragraph.",
      },
    },
    {
      name: "phone",
      type: "text",
      required: true,
      admin: {
        description:
          'Shown as written and linked to the dialler, for example "(+62) 711-311-772".',
      },
    },
    {
      name: "email",
      type: "email",
      required: true,
      admin: { description: "Shown as a mailto link." },
    },
  ],
});
