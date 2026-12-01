import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import { readMembersOrSite, SITE_READ_CONTEXT } from "./access";
import { SiteMessages } from "./collections/SiteMessages";
import { handleSiteMessages, readSiteMessages } from "./siteNotFound";

type Query = {
  collection: string;
  where?: { tenant?: { equals: number } };
  overrideAccess?: boolean;
  context?: unknown;
};

const tenants = [
  { id: 3, slug: "likutelaga" },
  { id: 4, slug: "duniakimia" },
];

const message = (tenant: number, title: string, page: number) => ({
  tenant,
  notFound: {
    code: "404",
    title,
    description: "  ",
    buttons: [
      {
        link: {
          type: "reference",
          reference: { relationTo: "pages", value: page },
          label: "Contact Us",
        },
        style: "text",
      },
    ],
  },
});

const pages = [
  { id: 8, path: "/contact-renamed", tenant: 3, _status: "published" },
  { id: 9, path: "/reach-us", tenant: 4, _status: "published" },
];

function fakePayload(messages: ReturnType<typeof message>[]) {
  const find = vi.fn(async ({ collection, where }: Query) => {
    if (collection === "pages") return { docs: pages };
    const rows =
      collection === "site-messages"
        ? messages.filter((row) => row.tenant === where?.tenant?.equals)
        : tenants.filter(
            (row) =>
              row.slug ===
              (where as unknown as { slug: { equals: string } }).slug.equals,
          );
    return { docs: rows };
  });
  return { payload: { find } as unknown as Payload, find };
}

const request = (query: string) =>
  new Request(`http://cms.test/api/site/messages?${query}`);

describe("GET /api/site/messages", () => {
  const messages = [message(3, "Liku missing", 8), message(4, "DKU gone", 9)];

  it.each([
    ["likutelaga", "Liku missing", "/contact-renamed"],
    ["duniakimia", "DKU gone", "/reach-us"],
  ])(
    "answers %s with its own text and current button paths",
    async (tenant, title, href) => {
      const { payload, find } = fakePayload(messages);
      const response = await handleSiteMessages(
        request(`tenant=${tenant}&locale=en`),
        async () => payload,
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        data: {
          tenant,
          locale: "en",
          notFound: {
            code: "404",
            title,
            description: null,
            buttons: [
              { label: "Contact Us", href, newTab: false, style: "text" },
            ],
          },
        },
      });
      const read = find.mock.calls.find(
        ([query]) => query.collection === "site-messages",
      )?.[0];
      expect([read?.overrideAccess, read?.context]).toEqual([
        false,
        SITE_READ_CONTEXT,
      ]);
    },
  );

  it("answers null when the tenant has no document yet", async () => {
    const { payload } = fakePayload([]);
    expect(
      await readSiteMessages(payload, { tenant: "likutelaga", locale: "id" }),
    ).toEqual({ tenant: "likutelaga", locale: "id", notFound: null });
  });

  it("lets the site read the documents", () => {
    expect(SiteMessages.access?.read).toBe(readMembersOrSite);
  });

  it("rejects a request without a known scope", async () => {
    const connect = vi.fn();
    const response = await handleSiteMessages(request("locale=en"), connect);
    expect(response.status).toBe(400);
    expect(connect).not.toHaveBeenCalled();
  });
});
