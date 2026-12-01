import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { brandEntries } from "@/gallery/brand";

import { Flag } from "./Flag";
import { Logo, LogoText } from "./Logo";
import { MembershipImage } from "./MembershipImage";

const media = (filename: string, alt = "uploaded") => ({
  id: 1,
  filename,
  alt,
});
const brand = {
  logoOnLight: media("light.png"),
  logoOnDark: media("dark.png"),
};
const empty = { logoOnLight: null, logoOnDark: null };

describe("brand marks", () => {
  afterEach(cleanup);

  it("has a gallery entry for every pack target", () => {
    const companies = ["indo-acid", "dunia-kimia", "liku-telaga"];
    const logos = ["logo", "logo-text"].flatMap((name) =>
      ["default", "invert"].flatMap((variant) =>
        companies.map((company) => `components/${name}/${variant}-${company}`),
      ),
    );
    expect(brandEntries.map((entry) => entry.id)).toEqual([
      ...logos,
      "components/flag/english",
      "components/flag/indonesia",
      "components/membership-image/default",
      "components/membership-image/variant2",
    ]);
  });

  it.each([
    ["indoacid", "Indonesian Acids Industry"],
    ["duniakimia", "Dunia Kimia Utama"],
    ["likutelaga", "Liku Telaga"],
  ] as const)("names the %s logos after the company", (company, name) => {
    const logo = render(<Logo company={company} brand={brand} />);
    expect(logo.getByRole("img").getAttribute("alt")).toBe(name);
    logo.unmount();
    const lockup = render(<LogoText company={company} brand={brand} />);
    expect(lockup.getAllByRole("img")).toHaveLength(1);
    expect(lockup.getByRole("img", { name })).toBeTruthy();
  });

  it("uses the dark surface mark when inverted", () => {
    const { container } = render(
      <Logo company="indoacid" brand={brand} variant="invert" />,
    );
    expect(container.querySelector("img")!.getAttribute("src")).toContain(
      "dark.png",
    );
  });

  it("renders no mark without CMS media, and keeps the wordmark", () => {
    const logo = render(<Logo company="indoacid" brand={empty} />);
    expect(logo.container.innerHTML).toBe("");
    const lockup = render(<LogoText company="indoacid" brand={empty} />);
    expect(lockup.container.querySelector("img")).toBeNull();
    expect(lockup.container.querySelector("path")).not.toBeNull();
  });

  it("hides a flag unless it is labelled, with its own mask each time", () => {
    const { container, getByRole } = render(
      <>
        <Flag country="english" />
        <Flag country="english" label="English" />
      </>,
    );
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(getByRole("img", { name: "English" })).toBeTruthy();
    const ids = [...container.querySelectorAll("mask")].map((mask) => mask.id);
    expect(new Set(ids).size).toBe(2);
  });

  it("takes the membership alt text from the media", () => {
    const { getByRole } = render(
      <MembershipImage media={media("m.png", "Member of the group")} />,
    );
    expect(getByRole("img", { name: "Member of the group" })).toBeTruthy();
    expect(render(<MembershipImage media={null} />).container.innerHTML).toBe(
      "",
    );
  });
});
