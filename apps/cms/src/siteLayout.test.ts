import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import { emptySiteLayout } from "@dilm/shared-types";

import { readMembersOrSite, SITE_READ_CONTEXT } from "./access";
import { Footer } from "./collections/Footer";
import { Header } from "./collections/Header";
import { readSiteLayout } from "./siteLayout";

type Query = { collection: string; depth: number; locale?: string };

function fakePayload(rows: Record<string, unknown[]>) {
  const find = vi.fn(async ({ collection }: Query) => ({
    docs: rows[collection] ?? [],
  }));
  return { payload: { find } as unknown as Payload, find };
}

const scope = { tenant: "likutelaga", locale: "id" } as const;
const tenants = [
  { id: 3, slug: "likutelaga", domain: "likutelaga.com" },
  { id: 4, slug: "duniakimia", domain: "sister.example" },
];

const reference = (relationTo: string, value: number, label: string) => ({
  type: "reference",
  reference: { relationTo, value },
  label,
});

describe("readSiteLayout", () => {
  const publication = {
    id: 9,
    title: "Publication",
    path: "/publication",
    tenant: 3,
    _status: "published",
  };

  it.each([
    [true, publication, "/publication"],
    [false, publication, null],
    [true, null, null],
    [true, { ...publication, _status: "draft" }, null],
    [true, { ...publication, tenant: 4 }, null],
  ])(
    "shows the search icon only with a Publication page (%s, %o)",
    async (showSearch, publicationPage, href) => {
      const { payload } = fakePayload({
        tenants,
        header: [{ id: 1, showSearch }],
        "tenant-settings": [{ id: 1, tenant: 3, routing: { publicationPage } }],
      });
      const { header } = await readSiteLayout(payload, scope);
      expect([header.showSearch, header.searchHref]).toEqual([
        href !== null,
        href,
      ]);
    },
  );

  it("answers a safe empty layout when the documents are missing", async () => {
    const { payload } = fakePayload({ tenants });
    expect(await readSiteLayout(payload, scope)).toEqual({
      ...scope,
      ...emptySiteLayout(),
    });
  });

  it("answers a safe empty layout for a tenant that is not set up", async () => {
    const { payload, find } = fakePayload({});
    expect(await readSiteLayout(payload, scope)).toEqual({
      ...scope,
      ...emptySiteLayout(),
    });
    expect(find).toHaveBeenCalledTimes(1);
  });

  it("copes with documents that have no content", async () => {
    const { payload } = fakePayload({
      tenants,
      header: [{ id: 1 }],
      footer: [{ id: 1 }],
      "tenant-settings": [{ id: 1 }],
    });
    const layout = await readSiteLayout(payload, scope);
    expect(layout.header).toEqual(emptySiteLayout().header);
    expect(layout.footer.linkColumns).toEqual([]);
    expect(layout.footer.partOf).toBeNull();
    expect(layout.brand).toEqual(emptySiteLayout().brand);
  });

  it("returns locale-free paths and populates media only", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { payload, find } = fakePayload({
      tenants,
      header: [
        {
          navItems: [
            {
              type: "link",
              link: {
                type: "internal",
                internalPath: "/career",
                label: "Career",
              },
            },
            {
              type: "dropdown",
              label: "About",
              children: [
                { link: reference("pages", 10, "Overview") },
                { link: reference("pages", 11, "Sister") },
                { link: reference("pages", 12, "Draft") },
              ],
            },
          ],
          cta: {
            enabled: true,
            style: "light",
            link: {
              type: "external",
              externalUrl: "https://example.com/a",
              newTab: true,
              label: "Visit",
            },
          },
        },
      ],
      footer: [
        { partOf: { enabled: true, label: "Part of", logo: 7 }, brand: {} },
      ],
      "tenant-settings": [
        {
          brand: { logoOnLight: 7, legalName: "PT Liku" },
          contactPhone: "old",
          contactPhones: [{ value: "1" }, { value: " 2 " }],
          waLink: "https://wa.me/1",
        },
      ],
      media: [{ id: 7, alt: "Logo", filename: "logo.png", uploadedBy: 1 }],
      pages: [
        { id: 10, _status: "published", tenant: 3, path: "/about/overview" },
        { id: 11, _status: "published", tenant: 4, path: "/sister" },
        { id: 12, _status: "draft", tenant: 3, path: "/draft" },
      ],
    });
    const layout = await readSiteLayout(payload, scope);

    expect(layout.header.navItems).toEqual([
      {
        type: "link",
        link: { label: "Career", href: "/career", newTab: false },
      },
      {
        type: "dropdown",
        label: "About",
        links: [
          { label: "Overview", href: "/about/overview", newTab: false },
          {
            label: "Sister",
            href: "https://sister.example/sister",
            newTab: false,
          },
          { label: "Draft", href: null, newTab: false },
        ],
      },
    ]);
    expect(layout.header.cta).toEqual({
      label: "Visit",
      href: "https://example.com/a",
      newTab: true,
      style: "light",
    });
    expect(layout.brand.logoOnLight).toMatchObject({ filename: "logo.png" });
    expect(layout.brand.logoOnLight).not.toHaveProperty("uploadedBy");
    expect(layout.footer.partOf?.logo?.id).toBe(7);
    expect(layout.brand.phones).toEqual(["1", "2"]);
    expect(layout.brand.emails).toEqual([]);
    expect(layout.brand.waLink).toBe("https://wa.me/1");
    for (const [query] of find.mock.calls) expect(query.depth).toBe(0);
  });

  it("lets only members and the site read the layout globals", () => {
    for (const global of [Header, Footer]) {
      expect(global.access?.read).toBe(readMembersOrSite);
    }
    expect(
      readMembersOrSite({ req: { context: SITE_READ_CONTEXT } } as never),
    ).toBe(true);
    expect(readMembersOrSite({ req: { context: {} } } as never)).toBe(false);
  });
});
