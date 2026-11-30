import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { buttonEntries } from "@/gallery/buttons";

import { Button, CMS_BUTTON_APPEARANCE, IconButton } from "./Button";
import { PlaceholderIcon } from "./icons";

afterEach(cleanup);

describe("Button", () => {
  it("is a non-submitting button without an href", () => {
    render(<Button>Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });

  it("can submit a form", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });

  it.each([
    ["/contact-us", "/en/contact-us"],
    ["/en/career", "/en/career"],
    ["https://example.com/a", "https://example.com/a"],
    ["mailto:a@example.com", "mailto:a@example.com"],
  ])("links %s to %s", (href, expected) => {
    render(
      <Button href={href} locale="en">
        Go
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe(expected);
    expect(link.hasAttribute("target")).toBe(false);
  });

  it("opens a new tab safely when asked", () => {
    render(
      <Button href="https://example.com" locale="id" newTab>
        Go
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("drops the hover style and the action when disabled", () => {
    render(<Button disabled>Send</Button>);
    const button = screen.getByRole<HTMLButtonElement>("button");
    expect(button.disabled).toBe(true);
    expect(button.className).not.toContain("hover:");
    expect(button.className).toContain("opacity-30");
  });

  it("has a visible keyboard focus ring", () => {
    render(<Button>Send</Button>);
    expect(screen.getByRole("button").className).toContain(
      "focus-visible:outline-border-action",
    );
  });
});

describe("IconButton", () => {
  it("is named by its label, as a button or a link", () => {
    render(
      <>
        <IconButton icon={PlaceholderIcon} label="Next" />
        <IconButton
          icon={PlaceholderIcon}
          label="Open"
          href="/career"
          locale="id"
        />
      </>,
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Open" }).getAttribute("href"),
    ).toBe("/id/career");
  });
});

describe("CMS button styles", () => {
  it("maps every style to a Figma variant", () => {
    expect(CMS_BUTTON_APPEARANCE).toEqual({
      primary: { kind: "primary", variant: "default" },
      light: { kind: "primary", variant: "invert" },
      text: { kind: "link", variant: "invert" },
    });
  });
});

describe("button gallery", () => {
  it("lists each kind in both variants and three states", () => {
    expect(new Set(buttonEntries.map((entry) => entry.id)).size).toBe(30);
  });
});
