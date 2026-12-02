import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { layout } from "@/content/fixtures/duniakimia.en";

import { SiteShell, type ShellData } from "./SiteShell";
import { copyrightText } from "./shell/SiteFooter";

const shell: ShellData = {
  tenant: "duniakimia",
  locale: "en",
  path: "/",
  layout: layout as ShellData["layout"],
};

afterEach(cleanup);

describe("SiteShell", () => {
  it("renders empty slots without layout data", () => {
    const { container } = render(<SiteShell>x</SiteShell>);
    expect(container.querySelector("main#main-content")).not.toBeNull();
    expect(container.querySelector("header")).not.toBeNull();
    expect(container.querySelector("footer")).not.toBeNull();
    expect(container.querySelector("[data-slot=contact-band]")).toBeNull();
  });

  it("fills the header, footer and contact band from the layout", () => {
    const { container } = render(<SiteShell shell={shell}>x</SiteShell>);
    expect(container.querySelector("[data-slot=contact-band]")).not.toBeNull();
    expect(
      container.querySelector("header a[href='/en/contact-us']"),
    ).not.toBeNull();
    expect(container.querySelector("footer")?.textContent).toContain(
      "PT Dunia Kimia Utama",
    );
  });

  it("drops the contact band on request", () => {
    const { container } = render(
      <SiteShell shell={shell} showContactBand={false}>
        x
      </SiteShell>,
    );
    expect(container.querySelector("footer")).not.toBeNull();
    expect(container.querySelector("[data-slot=contact-band]")).toBeNull();
  });

  it("reads the chat button from the WhatsApp link", () => {
    const { container, rerender } = render(
      <SiteShell shell={shell}>x</SiteShell>,
    );
    const chat = container.querySelector("[data-shell-overlay] a");
    expect(chat?.getAttribute("href")).toBe(layout.brand.waLink);
    rerender(
      <SiteShell
        shell={{
          ...shell,
          layout: {
            ...shell.layout,
            brand: { ...shell.layout.brand, waLink: null },
          },
        }}
      >
        x
      </SiteShell>,
    );
    expect(container.querySelector("[data-shell-overlay]")).toBeNull();
  });

  it("fills the copyright placeholders", () => {
    expect(copyrightText("(c) {year} {legalName}", "PT A", 2026)).toBe(
      "(c) 2026 PT A",
    );
    expect(copyrightText(null, "PT A")).toBeNull();
  });
});

describe("mobile menu drawer", () => {
  it("keeps focus inside, closes on Escape and returns focus to the button", () => {
    render(<SiteShell shell={shell}>x</SiteShell>);
    const button = screen.getByRole("button", { name: "Menu" });
    button.focus();
    fireEvent.click(button);
    screen.getByRole("dialog", { name: "Menu" });
    const header = document.querySelector("header")!;
    expect(header.contains(document.activeElement)).toBe(true);
    const links = header.querySelectorAll<HTMLElement>("a[href]");
    links[links.length - 1]!.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(header.contains(document.activeElement)).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Close menu" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Menu" }),
    );
  });
});
