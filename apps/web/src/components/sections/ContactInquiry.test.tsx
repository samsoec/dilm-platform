import type { ContactInquiryBlock, SiteCompany } from "@dilm/shared-types";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { routes } from "@/content/fixtures/duniakimia.en";

import { ContactInquiry } from "./ContactInquiry";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const contact = routes.find((route) => route.path === "/contact-us")!;

const block = (contact.layout as unknown as ContactInquiryBlock[]).find(
  (row) => row.blockType === "contactInquiry",
)!;

const company = (
  contact.context as unknown as { companies: Record<string, SiteCompany> }
).companies["2"];

const view = (more: Partial<SiteCompany["contact"]> = {}, brand = {}) =>
  render(
    <ContactInquiry
      block={block}
      locale="en"
      company={{
        ...company,
        contact: { ...company.contact, ...more },
        brand: { ...company.brand, ...brand },
      }}
    />,
  );

function fill(values: Record<string, string>) {
  for (const [name, value] of Object.entries(values)) {
    fireEvent.change(document.querySelector(`[name="${name}"]`)!, {
      target: { value },
    });
  }
}

const VALID = {
  fullName: "Sari Wijaya",
  company: "PT Contoh",
  workEmail: "sari@contoh.example",
  phone: "+62 812 3456 7890",
  message: "Quote please",
};

function submit() {
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Submit Inquiry" }));
}

describe("ContactInquiry", () => {
  it("shows the company's details with tel and mail links", () => {
    view();
    expect(
      screen.getByRole("heading", { name: "Dunia Kimia Utama" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: company.contact.phones[0]! })
        .getAttribute("href"),
    ).toBe("tel:+62711311772");
    expect(
      screen
        .getByRole("link", { name: company.contact.emails[0]! })
        .getAttribute("href"),
    ).toBe(`mailto:${company.contact.emails[0]}`);
  });

  it("shows several phones and emails as separate links joined by slashes", () => {
    view({
      phones: ["021-111", "021-222"],
      emails: ["a@x.example", "b@x.example"],
    });
    const hrefs = (prefix: string) =>
      [...document.querySelectorAll(`[href^='${prefix}']`)].map((link) =>
        link.getAttribute("href"),
      );
    expect(hrefs("tel:")).toEqual(["tel:021111", "tel:021222"]);
    expect(hrefs("mailto:")).toEqual([
      "mailto:a@x.example",
      "mailto:b@x.example",
    ]);
    expect(document.body.textContent).toContain("021-111/021-222");
  });

  it("renders nothing for empty details", () => {
    view({ phones: [], emails: [] }, { address: null });
    expect(screen.queryByRole("link", { name: /@/ })).toBeNull();
    expect(document.querySelector("[href^='tel:']")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Dunia Kimia Utama" }),
    ).toBeTruthy();
  });

  it("renders no details when the site has no company", () => {
    render(<ContactInquiry block={block} locale="en" company={null} />);
    expect(
      screen.queryByRole("heading", { level: 3, name: /Dunia/ }),
    ).toBeNull();
    expect(screen.getByRole("button", { name: "Submit Inquiry" })).toBeTruthy();
  });

  it("keeps the honeypot out of reach of visitors", () => {
    view();
    const trap = document.querySelector<HTMLInputElement>('[name="homepage"]')!;
    expect(trap.tabIndex).toBe(-1);
    expect(trap.autocomplete).toBe("off");
    expect(trap.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("shows CMS messages and announces them when the form is invalid", async () => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    view();
    fireEvent.click(screen.getByRole("button", { name: "Submit Inquiry" }));
    expect(send).not.toHaveBeenCalled();
    expect(await screen.findAllByText("This field is required")).toHaveLength(
      5,
    );
    expect(
      screen.getByText("Tick the consent box to send the form"),
    ).toBeTruthy();
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("This field is required");
    expect(document.querySelector("form")!.getAttribute("data-state")).toBe(
      "invalid",
    );
    const first = document.querySelector('[name="fullName"]')!;
    expect(first.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(first);
  });

  it("sends the inquiry and then shows the success message", async () => {
    let finish: (response: Response) => void = () => {};
    const send = vi.fn(
      () => new Promise<Response>((resolve) => (finish = resolve)),
    );
    vi.stubGlobal("fetch", send);
    view();
    fill(VALID);
    submit();
    await waitFor(() =>
      expect(document.querySelector("form")!.getAttribute("data-state")).toBe(
        "submitting",
      ),
    );
    const busy = screen.getByRole("button", { name: "Sending…" });
    expect((busy as HTMLButtonElement).disabled).toBe(true);
    finish(Response.json({ status: "received" }));
    await screen.findByText(/Your inquiry has been sent/);
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("status")),
    );
    expect(send).toHaveBeenCalledTimes(1);
    const body = JSON.parse(
      String((send.mock.calls[0] as unknown as [string, RequestInit])[1].body),
    );
    expect(body).toMatchObject({
      locale: "en",
      consent: true,
      policyVersion: "2026-11",
      fields: VALID,
    });
  });

  it("shows the endpoint's problems for one field", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { status: "invalid", problems: { phone: "invalidPhone" } },
          { status: 400 },
        ),
      ),
    );
    view();
    fill(VALID);
    submit();
    expect(
      (await screen.findAllByText("Enter a valid phone number")).length,
    ).toBeGreaterThan(0);
  });

  it("keeps the form and announces the error message when sending fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ status: "error" }, { status: 503 })),
    );
    view();
    fill(VALID);
    submit();
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Something went wrong");
    expect(document.activeElement).toBe(alert);
    expect(
      (document.querySelector('[name="fullName"]') as HTMLInputElement).value,
    ).toBe("Sari Wijaya");
    expect(
      (
        screen.getByRole("button", {
          name: "Submit Inquiry",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
  });

  it("shows the error message when a field has a problem the CMS has no text for", async () => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    view();
    fill({ ...VALID, fullName: "visit example.com" });
    submit();
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Something went wrong");
    expect(alert.className).not.toContain("sr-only");
    expect(send).not.toHaveBeenCalled();
  });

  it("has no axe violations when idle or invalid", async () => {
    view();
    const idle = await axe.run(document.body, {
      rules: {
        "color-contrast": { enabled: false },
        region: { enabled: false },
      },
    });
    expect(idle.violations.map((v) => v.id)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Submit Inquiry" }));
    await screen.findAllByText("This field is required");
    const invalid = await axe.run(document.body, {
      rules: {
        "color-contrast": { enabled: false },
        region: { enabled: false },
      },
    });
    expect(invalid.violations.map((v) => v.id)).toEqual([]);
  });
});
