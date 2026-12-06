import type { EntityContactsBlock, SiteCompany } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ContactEntities, otherCompanies } from "./ContactEntities";

const block = {
  blockType: "entityContacts",
  source: "others",
  entities: [1, 2],
  heading: { eyebrow: "OTHER CONTACTS", align: "center" },
} as EntityContactsBlock;

const company = (id: number, name: string) =>
  ({
    id,
    name,
    domain: `c${id}.example`,
    brand: { address: "Jl. Raya", logoOnLight: null, logoOnDark: null },
    contact: {
      phones: ["021-123"],
      emails: [`c${id}@example.com`],
      waLink: null,
    },
  }) as SiteCompany;

const companies = { "1": company(1, "Alpha"), "2": company(2, "Beta") };

afterEach(cleanup);

describe("ContactEntities", () => {
  it("leaves the current company out", () => {
    expect(otherCompanies(block, companies, 2).map((c) => c.name)).toEqual([
      "Alpha",
    ]);
  });

  it("lists every other company when none are chosen", () => {
    const open = { ...block, entities: null };
    expect(otherCompanies(open, companies, 1).map((c) => c.id)).toEqual([2]);
  });

  it("renders contact rows and skips the empty optional parts", () => {
    render(
      <ContactEntities
        block={block}
        companies={otherCompanies(block, companies, 2)}
        locale="en"
      />,
    );
    expect(
      screen.getByRole("link", { name: "021-123" }).getAttribute("href"),
    ).toBe("tel:021123");
    expect(screen.queryByText("Beta")).toBeNull();
    expect(screen.queryByRole("link", { name: /visit/i })).toBeNull();
  });

  it("renders nothing without companies", () => {
    const { container } = render(
      <ContactEntities block={block} companies={[]} locale="en" />,
    );
    expect(container.innerHTML).toBe("");
  });
});
