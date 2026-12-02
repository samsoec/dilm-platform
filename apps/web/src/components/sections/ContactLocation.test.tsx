import type { LocationMapBlock, SiteCompany } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ContactLocation } from "./ContactLocation";

const block = {
  blockType: "locationMap",
  linkLabel: "Open Google Map",
} as LocationMapBlock;

const company = (url: string | null) =>
  ({
    name: "Dunia Kimia Utama",
    brand: { address: "Jl. Raya 24" },
    profile: { googleMapsUrl: url },
  }) as SiteCompany;

afterEach(cleanup);

describe("ContactLocation", () => {
  it("shows the company, address and a keyboard-reachable map link", () => {
    render(
      <ContactLocation
        block={block}
        company={company("https://maps.example/x")}
        locale="en"
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Dunia Kimia Utama" }),
    ).toBeTruthy();
    expect(screen.getByText("Jl. Raya 24")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Open Google Map" });
    expect(link.getAttribute("href")).toBe("https://maps.example/x");
    expect(link.getAttribute("tabindex")).not.toBe("-1");
  });

  it("omits the link without a map URL and the section without a company", () => {
    const { container, rerender } = render(
      <ContactLocation block={block} company={company(null)} locale="en" />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    rerender(<ContactLocation block={block} company={null} locale="en" />);
    expect(container.firstChild).toBeNull();
  });
});
