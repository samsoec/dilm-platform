import {
  SITE_MESSAGES_ENDPOINT,
  siteEndpointPath,
  type SiteMessages,
  type TenantSlug,
} from "@dilm/shared-types";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const root = vi.hoisted(() => ({ tenant: "", locale: "" }));
const cms = vi.hoisted(() => ({
  fixtures: {} as Record<string, unknown>,
}));

vi.mock("next/root-params", () => ({
  tenant: async () => root.tenant,
  locale: async () => root.locale,
}));
vi.mock("next/cache", () => ({
  unstable_cache: (read: () => unknown) => read,
}));
vi.mock("@/content/transport", async (original) => {
  const actual = await original<typeof import("@/content/transport")>();
  return {
    ...actual,
    selectTransport: () => actual.fixtureTransport(cms.fixtures),
  };
});

import NotFound, { metadata } from "./not-found";

function stored(tenant: TenantSlug, locale: "en" | "id", title: string | null) {
  const answer: SiteMessages = {
    tenant,
    locale,
    notFound:
      title === null
        ? null
        : {
            code: "404",
            title,
            description: `${title} description`,
            buttons: [
              {
                label: "Contact Us",
                href: "/contact-renamed",
                newTab: false,
                style: "text",
              },
              { label: "Gone", href: null, newTab: false, style: "primary" },
            ],
          },
  };
  cms.fixtures[siteEndpointPath(SITE_MESSAGES_ENDPOINT, { tenant, locale })] =
    answer;
}

async function show(tenant: string, locale: string) {
  Object.assign(root, { tenant, locale });
  return render(await NotFound()).container;
}

describe("company not found page", () => {
  const warn = vi.spyOn(console, "warn");
  const error = vi.spyOn(console, "error");

  beforeEach(() => {
    cms.fixtures = {};
    warn.mockReset().mockImplementation(() => {});
    error.mockReset().mockImplementation(() => {});
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it.each([
    ["likutelaga", "id", "Liku missing"],
    ["duniakimia", "en", "DKU gone"],
  ] as const)(
    "shows the %s text without the contact band, noindex",
    async (tenant, locale, title) => {
      stored("likutelaga", "id", "Liku missing");
      stored("duniakimia", "en", "DKU gone");
      const page = await show(tenant, locale);
      expect(page.querySelector("h1")?.textContent).toBe(title);
      expect(page.textContent).toContain(`${title} description`);
      expect(
        [...page.querySelectorAll("main a")].map((link) => [
          link.textContent,
          link.getAttribute("href"),
        ]),
      ).toEqual([["Contact Us", `/${locale}/contact-renamed`]]);
      expect(page.querySelector("header")).not.toBeNull();
      expect(page.querySelector("footer")).not.toBeNull();
      expect(page.querySelector("[data-slot=contact-band]")).toBeNull();
      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(warn).not.toHaveBeenCalled();
    },
  );

  it("uses the built-in English copy and logs it without a document", async () => {
    stored("indoacid", "id", null);
    const page = await show("indoacid", "id");
    expect(page.querySelector("h1")?.textContent).toBe(
      "Looks Like This Page Is Missing",
    );
    expect(
      [...page.querySelectorAll("main a")].map((link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(["/en", "/en/contact-us"]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("No site-messages document for indoacid"),
    );
  });

  it("never throws when the CMS cannot answer", async () => {
    const page = await show("indoacid", "en");
    expect(page.querySelector("h1")?.textContent).toBe(
      "Looks Like This Page Is Missing",
    );
    expect(error).toHaveBeenCalled();
  });

  it("falls back for a tenant or locale it does not know", async () => {
    const page = await show("nope", "xx");
    expect(page.querySelector("h1")?.textContent).toBe(
      "Looks Like This Page Is Missing",
    );
  });
});
