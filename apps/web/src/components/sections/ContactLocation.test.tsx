import type { SiteCompany } from "@dilm/shared-types";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ContactLocation, mapsEmbedSrc } from "./ContactLocation";

const SRC = "https://www.google.com/maps/embed?pb=!1m18!1m12";

const company = (embed: string | null) =>
  ({
    name: "Dunia Kimia Utama",
    profile: { googleMapsEmbed: embed },
  }) as SiteCompany;

afterEach(cleanup);

describe("mapsEmbedSrc", () => {
  it("accepts only Google Maps embed addresses", () => {
    expect(mapsEmbedSrc(SRC)).toBe(SRC);
    expect(mapsEmbedSrc("https://www.google.com/maps/embed?pb=")).toBeNull();
    expect(mapsEmbedSrc("https://maps.google.com/?q=x")).toBeNull();
    expect(mapsEmbedSrc("http://www.google.com/maps/embed?pb=x")).toBeNull();
    expect(mapsEmbedSrc("javascript:alert(1)")).toBeNull();
    expect(mapsEmbedSrc("")).toBeNull();
    expect(mapsEmbedSrc(null)).toBeNull();
  });
});

describe("ContactLocation", () => {
  it("renders a lazy full-width iframe titled with the company name", () => {
    const { container } = render(<ContactLocation company={company(SRC)} />);
    const frame = container.querySelector("iframe")!;
    expect(frame.getAttribute("src")).toBe(SRC);
    expect(frame.getAttribute("loading")).toBe("lazy");
    expect(frame.getAttribute("title")).toBe("Dunia Kimia Utama");
    expect(frame.className).toContain("h-[35rem]");
    expect(frame.className).toContain("w-full");
    expect(container.querySelector("a, h1, h2, h3, h4, h5, h6")).toBeNull();
  });

  it("renders nothing without an embed or a company", () => {
    const { container, rerender } = render(
      <ContactLocation company={company(null)} />,
    );
    expect(container.firstChild).toBeNull();
    rerender(<ContactLocation company={null} />);
    expect(container.firstChild).toBeNull();
    rerender(<ContactLocation company={company("https://evil.test/x")} />);
    expect(container.firstChild).toBeNull();
  });
});
