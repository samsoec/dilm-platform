import type { Field, Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import { signPreviewToken } from "@dilm/runtime-config/preview";
import { SITE_PREVIEW_HEADER, sitePreviewSubject } from "@dilm/shared-types";

import {
  SITE_ROUTE_MAX_READS,
  readSiteRedirect,
  readSiteRoute,
} from "./siteRoute";
import { handleSiteRedirect, handleSiteRoute } from "./siteRouteRequest";

type Doc = Record<string, unknown>;

const liku = { id: 1, slug: "likutelaga", domain: "likutelaga.com" };
const dku = { id: 2, slug: "duniakimia", domain: "duniakimiautama.com" };

const items: Field = {
  name: "items",
  type: "relationship",
  relationTo: "products",
  hasMany: true,
};

const reference: Field = {
  name: "link",
  type: "group",
  fields: [
    {
      name: "reference",
      type: "relationship",
      relationTo: ["pages", "jobs"],
    },
  ],
};

const layout: Field = {
  name: "layout",
  type: "blocks",
  blocks: [{ slug: "showcase", fields: [items, reference] }],
};

const fieldsOf: Record<string, Field[]> = {
  pages: [layout],
  "shared-pages": [layout],
  "detail-templates": [layout],
  "shared-detail-templates": [layout],
  redirects: [{ name: "to", type: "group", fields: reference.fields }],
};

function valueAt(doc: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((node, key) => (node as Doc | undefined)?.[key], doc);
}

function matches(doc: Doc, where: Doc): boolean {
  return Object.entries(where).every(([key, clause]) => {
    if (key === "and") return (clause as Doc[]).every((c) => matches(doc, c));
    if (key === "or") return (clause as Doc[]).some((c) => matches(doc, c));
    const value =
      key === "tenant"
        ? (valueAt(doc, "tenant.id") ?? doc.tenant)
        : valueAt(doc, key);
    const rule = clause as Doc;
    if ("exists" in rule) return Boolean(value) === rule.exists;
    if ("in" in rule) return (rule.in as unknown[]).includes(value);
    if ("greater_than" in rule) {
      return String(value) > String(rule.greater_than);
    }
    if ("less_than" in rule) return String(value) < String(rule.less_than);
    return String(value) === String(rule.equals);
  });
}

const product = (id: number, over: Doc = {}) => ({
  id,
  name: `Product ${id}`,
  path: `/our-products/p${id}`,
  _status: "published",
  ...over,
});

const route = (
  relationTo: string,
  doc: Doc,
  path: string,
  tenant: Doc | null = null,
) => ({ locale: "en", path, tenant, doc: { relationTo, value: doc } });

const block = (more: Doc = {}) => ({
  blockType: "showcase",
  id: "b1",
  ...more,
});

function world(over: Record<string, Doc[]> = {}) {
  const home = {
    id: 10,
    title: "Home",
    path: "/",
    _status: "published",
    tenant: liku,
    updatedBy: 7,
    layout: [
      block({
        items: [
          product(1),
          product(2, { path: "" }),
          product(3, { _status: "draft" }),
          4,
        ],
        link: {
          reference: {
            relationTo: "jobs",
            value: {
              id: 40,
              path: "/career/x",
              _status: "published",
              tenant: dku,
            },
          },
        },
      }),
    ],
  };
  const products = { id: 20, title: "Our Products", path: "/our-products" };
  const record = product(1);
  const job = {
    id: 30,
    title: "Engineer",
    path: "/career/engineer",
    _status: "published",
    tenant: liku,
  };
  const post = {
    id: 50,
    title: "News",
    path: "/category/news/hello",
    _status: "published",
    tenant: liku,
  };
  const category = { id: 60, name: "News", path: "/category/news" };
  const template = (id: number, recordType: string, tenant?: Doc) => ({
    id,
    recordType,
    tenant,
    _status: "published",
    layout: [block({ blockName: "About {title}" })],
  });
  const data: Record<string, Doc[]> = {
    routes: [
      route("pages", home, "/", liku),
      route("shared-pages", products, "/our-products"),
      route("products", record, "/our-products/p1"),
      route("solutions", { id: 25 }, "/our-solutions/s"),
      route("jobs", job, "/career/engineer", liku),
      route("posts", post, "/category/news/hello", liku),
      route("categories", category, "/category/news"),
    ],
    pages: [home],
    "shared-pages": [{ ...products, _status: "published", layout: [] }],
    products: [record],
    solutions: [
      { id: 25, name: "S", path: "/our-solutions/s", _status: "published" },
    ],
    jobs: [job],
    posts: [post],
    categories: [category],
    "shared-detail-templates": [
      template(1, "product"),
      template(2, "solution"),
    ],
    "detail-templates": [
      template(3, "job", liku),
      template(4, "post", liku),
      template(5, "category", liku),
    ],
    ...over,
  };
  const find = vi.fn(
    async (args: {
      collection: string;
      where: Doc;
      sort?: string | string[];
    }) => {
      const keys = [args.sort ?? []].flat();
      const compare = (a: Doc, b: Doc) => {
        for (const key of keys) {
          const x = a[key] ?? Infinity;
          const y = b[key] ?? Infinity;
          if (x !== y) return (x as number) < (y as number) ? -1 : 1;
        }
        return 0;
      };
      return {
        docs: structuredClone(
          (data[args.collection] ?? [])
            .filter((doc) => matches(doc, args.where))
            .sort(compare),
        ),
      };
    },
  );
  const logger = { error: vi.fn(), warn: vi.fn() };
  const collections = new Proxy(
    {},
    {
      get: (_, slug: string) => ({
        config: { fields: fieldsOf[slug] ?? [] },
      }),
    },
  );
  const payload = { find, logger, collections } as unknown as Payload;
  return { payload, find, logger };
}

const scope = { tenant: "likutelaga", locale: "en" } as const;

describe("readSiteRoute", () => {
  it.each([
    ["/", "page", 2],
    ["/our-products", "shared-page", 2],
    ["/our-products/p1", "product", 3],
    ["/our-solutions/s", "solution", 3],
    ["/career/engineer", "job", 3],
    ["/category/news/hello", "post", 4],
    ["/category/news", "category", 3],
  ])("resolves %s as a %s in %i reads", async (path, kind, reads) => {
    const { payload, find } = world();
    const found = await readSiteRoute(payload, scope, path);
    expect(found).toMatchObject({ ...scope, path, kind });
    expect(find).toHaveBeenCalledTimes(reads);
    expect(find.mock.calls[0]?.[0].collection).toBe("routes");
  });

  it("keeps only usable cards and links, and hides authoring fields", async () => {
    const { payload } = world();
    const found = await readSiteRoute(payload, scope, "/");
    const shown = found!.layout[0] as unknown as { items: Doc[] };
    expect(shown.items.map((item) => item.id)).toEqual([1]);
    expect(found!.context.links).toEqual({
      "products:1": "/our-products/p1",
      "jobs:40": "https://duniakimiautama.com/career/x",
    });
    expect(found!.doc).not.toHaveProperty("updatedBy");
    expect(found!.doc).not.toHaveProperty("layout");
    expect(found!.tags).toEqual(["layout:likutelaga", "route:likutelaga:en:/"]);
  });

  it("renders a record in its template with the title and base page", async () => {
    const { payload } = world();
    const found = await readSiteRoute(payload, scope, "/our-products/p1");
    expect(found!.layout[0]).toMatchObject({ blockName: "About Product 1" });
    expect(found!.context.recordType).toBe("product");
    expect(found!.context.breadcrumbs).toEqual([
      { label: "Our Products", href: "/our-products" },
      { label: "Product 1" },
    ]);
    expect(found!.tags).toContain("route:shared:en:/our-products/p1");
  });

  it("leaves the post being read out of its highlights", async () => {
    const article = {
      blockType: "postArticle",
      highlights: { items: [{ id: 51 }, { id: 50 }, { id: 52 }] },
    };
    const { payload } = world({
      "detail-templates": [
        {
          id: 4,
          recordType: "post",
          tenant: liku,
          _status: "published",
          layout: [article],
        },
      ],
    });
    const found = await readSiteRoute(payload, scope, "/category/news/hello");
    expect(found!.layout[0]).toMatchObject({
      highlights: { items: [{ id: 51 }, { id: 52 }] },
    });
  });

  it("does not show another company's post", async () => {
    const { payload } = world();
    expect(
      await readSiteRoute(
        payload,
        { tenant: "duniakimia", locale: "en" },
        "/category/news/hello",
      ),
    ).toBeNull();
  });

  it("answers null and logs when no template is published", async () => {
    const { payload, logger } = world({ "detail-templates": [] });
    expect(await readSiteRoute(payload, scope, "/career/engineer")).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining("job template for likutelaga"),
    );
  });

  it("answers null for a record with no address because its base page is missing", async () => {
    const { payload, find } = world({ routes: [] });
    expect(await readSiteRoute(payload, scope, "/our-products/p1")).toBeNull();
    expect(find).toHaveBeenCalledTimes(1);
  });

  it("reads drafts through the same reads with access overridden", async () => {
    const { payload, find } = world();
    await readSiteRoute(payload, scope, "/", { draft: true });
    expect(find.mock.calls[1]?.[0]).toMatchObject({
      draft: true,
      overrideAccess: true,
    });
  });

  it("lists the item's path per language for a draft only", async () => {
    const { payload } = world({
      pages: [
        { id: 11, path: { en: "/new", id: "/baru" }, tenant: liku, layout: [] },
      ],
      routes: [
        {
          path: "/new",
          locale: "en",
          tenant: liku,
          doc: { relationTo: "pages", value: 11 },
        },
      ],
    });
    const preview = await readSiteRoute(payload, scope, "/new", {
      draft: true,
    });
    expect(preview?.context.alternates).toEqual({ en: "/new", id: "/baru" });
    const live = await readSiteRoute(world().payload, scope, "/");
    expect(live?.context).not.toHaveProperty("alternates");
  });

  it("finds a never published page by path in draft mode only", async () => {
    const { payload } = world({
      pages: [{ id: 11, path: "/new", tenant: liku, layout: [] }],
    });
    expect(await readSiteRoute(payload, scope, "/new")).toBeNull();
    expect(
      await readSiteRoute(payload, scope, "/new", { draft: true }),
    ).toMatchObject({ kind: "page" });
  });
});

describe("readSiteRoute sibling menu", () => {
  const tab = (id: number, slug: string, over: Doc = {}) => ({
    id,
    title: `Tab ${id}`,
    path: `/investor-relations/${slug}`,
    parent: 90,
    _status: "published",
    tenant: liku,
    layout: [],
    ...over,
  });
  const tabs = [
    tab(91, "one", { menuOrder: 1 }),
    tab(92, "two", { _status: "draft", menuOrder: 2 }),
    tab(93, "three", { menuOrder: 3 }),
    tab(94, "other", { tenant: dku, menuOrder: 0 }),
    tab(5, "contact", { menuOrder: 4 }),
    tab(6, "unnumbered"),
  ];
  const setup = () =>
    world({
      routes: [
        route("pages", tabs[2], "/investor-relations/three", liku),
        route("pages", { id: 10, path: "/", tenant: liku }, "/", liku),
      ],
      pages: [
        ...tabs,
        { id: 10, path: "/", tenant: liku, _status: "published" },
      ],
    });

  it("lists the published siblings of the company in page order", async () => {
    const { payload } = setup();
    const result = await readSiteRoute(
      payload,
      scope,
      "/investor-relations/three",
    );
    expect(result?.context.siblings).toEqual([
      { title: "Tab 91", path: "/investor-relations/one", current: false },
      { title: "Tab 93", path: "/investor-relations/three", current: true },
      { title: "Tab 5", path: "/investor-relations/contact", current: false },
      {
        title: "Tab 6",
        path: "/investor-relations/unnumbered",
        current: false,
      },
    ]);
  });

  it("names the tab menu after a parent that shows child tabs", async () => {
    const parent = {
      id: 90,
      title: "Hubungan Investor",
      childTabs: true,
      tenant: liku,
      _status: "published",
    };
    const read = async (childTabs: boolean) => {
      const { payload } = world({
        routes: [route("pages", tabs[2], "/hubungan-investor/three", liku)],
        pages: [...tabs, { ...parent, childTabs }],
      });
      const result = await readSiteRoute(
        payload,
        scope,
        "/hubungan-investor/three",
      );
      return result?.context.tabs;
    };
    expect(await read(true)).toEqual({ label: "Hubungan Investor" });
    expect(await read(false)).toBeNull();
  });

  it("is empty for a page without a parent", async () => {
    const { payload } = setup();
    const result = await readSiteRoute(payload, scope, "/");
    expect(result?.context.siblings).toEqual([]);
  });
});

describe("readSiteRoute company sections", () => {
  const indoacid = {
    id: 3,
    slug: "indoacid",
    name: "Indonesian Acids",
    domain: "indonesianacidsindustry.com",
  };
  const tenants = [
    { ...liku, name: "Liku Telaga" },
    { ...dku, name: "Dunia Kimia" },
    indoacid,
  ];
  const logo = { id: 90, alt: "Logo", url: "/logo.png" };
  const settings = [1, 2, 3].map((id) => ({
    tenant: { id },
    brand: {
      legalName: `PT ${id}`,
      address: " ",
      logoOnLight: logo,
      logoOnDark: { ...logo, deletedAt: "2026-01-01" },
    },
    contactEmails: [{ value: `hello${id}@example.test` }],
    recruiterEmail: "recruiter@example.test",
    updatedBy: { email: "editor@example.test" },
    profile: { mapLocation: { latitude: id, longitude: id } },
  }));
  const sections = (layout: Doc[], over: Record<string, Doc[]> = {}) => {
    const page = {
      id: 11,
      path: "/group",
      _status: "published",
      layout,
    };
    return world({
      routes: [route("shared-pages", page, "/group")],
      "shared-pages": [page],
      tenants,
      "tenant-settings": settings,
      ...over,
    });
  };
  const read = (payload: Payload) => readSiteRoute(payload, scope, "/group");

  it("returns the details of the picked companies", async () => {
    const { payload } = sections([
      { blockType: "groupShowcase", entities: [3, 2, 99] },
    ]);
    const found = await read(payload);
    expect(found!.layout[0]).toMatchObject({ entities: [3, 2] });
    expect(Object.keys(found!.context.companies)).toEqual(["2", "3"]);
    expect(found!.context.companies["2"]).toEqual({
      id: 2,
      slug: "duniakimia",
      name: "Dunia Kimia",
      domain: "duniakimiautama.com",
      brand: {
        legalName: "PT 2",
        address: null,
        logoOnLight: expect.objectContaining({ id: 90, url: "/logo.png" }),
        logoOnDark: null,
      },
      contact: {
        emails: ["hello2@example.test"],
        phones: [],
        waLink: null,
      },
      profile: {
        coverImage: null,
        regions: [],
        mapLocation: { latitude: 2, longitude: 2 },
        googleMapsUrl: null,
        googleMapsEmbed: null,
      },
    });
    expect(JSON.stringify(found)).not.toMatch(/recruiter|editor@/);
  });

  it("lists every other company for the others source", async () => {
    const { payload } = sections([
      { blockType: "entityContacts", source: "others", entities: [] },
    ]);
    const found = await read(payload);
    expect(found!.layout[0]).toMatchObject({ entities: [2, 3] });
    expect(Object.keys(found!.context.companies)).toEqual(["2", "3"]);
  });

  it("keeps hand-picked contacts as picked", async () => {
    const { payload } = sections([
      { blockType: "entityContacts", source: "manual", entities: [1] },
    ]);
    expect((await read(payload))!.layout[0]).toMatchObject({ entities: [1] });
  });

  it("shows the viewed company where none is picked", async () => {
    const { payload } = sections([
      { blockType: "locationMap" },
      { blockType: "locationMap", entity: 3 },
      { blockType: "contactInquiry" },
    ]);
    const found = await read(payload);
    expect(found!.layout).toMatchObject([
      { entity: 1 },
      { entity: 3 },
      { blockType: "contactInquiry" },
    ]);
    expect(found!.context.currentCompanyId).toBe(1);
    expect(Object.keys(found!.context.companies)).toEqual(["1", "3"]);
  });

  it("asks for settings in the requested language through site access", async () => {
    const { payload, find } = sections([{ blockType: "contactInquiry" }]);
    await readSiteRoute(payload, { ...scope, locale: "en" }, "/group");
    expect(find.mock.calls.at(-1)?.[0]).toMatchObject({
      collection: "tenant-settings",
      locale: "en",
      fallbackLocale: "en",
      overrideAccess: false,
      select: expect.not.objectContaining({ recruiterEmail: true }),
    });
  });

  it("stays within the read limit for the heaviest page", async () => {
    const layout = [
      { blockType: "productShowcase", source: "all" },
      { blockType: "solutionShowcase", source: "all" },
      { blockType: "jobListing" },
      { blockType: "jobShowcase", source: "latest" },
      { blockType: "postShowcase", source: "latest", categories: [70] },
      { blockType: "postShowcase", source: "latest" },
      { blockType: "groupShowcase", entities: [1, 2, 3] },
      { blockType: "entityContacts", source: "others" },
      { blockType: "locationMap" },
      { blockType: "contactInquiry" },
    ];
    const { payload, find } = world({
      "detail-templates": [
        {
          id: 4,
          recordType: "post",
          tenant: liku,
          _status: "published",
          layout: [{ blockType: "publicationHero" }, ...layout],
        },
      ],
      tenants,
      "tenant-settings": settings,
      posts: [
        {
          id: 50,
          path: "/category/news/hello",
          _status: "published",
          tenant: liku,
          publishedAt: "2026-01-02T00:00:00.000Z",
        },
        {
          id: 51,
          path: "/category/news/older",
          primaryCategory: 70,
          _status: "published",
          tenant: liku,
          publishedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    });
    await readSiteRoute(payload, scope, "/category/news/hello");
    expect(find).toHaveBeenCalledTimes(SITE_ROUTE_MAX_READS - 1);
  });
});

describe("readSiteRoute post navigation", () => {
  const publication = {
    id: 80,
    title: "Publication",
    path: "/publication",
    _status: "published",
    tenant: 1,
  };
  const settings = (page: unknown) => [
    { tenant: liku, routing: { publicationPage: page } },
  ];
  const story = (id: number, day: string, over: Doc = {}) => ({
    id,
    title: `Post ${id}`,
    path: `/category/news/p${id}`,
    _status: "published",
    tenant: liku,
    publishedAt: `2026-01-${day}T00:00:00.000Z`,
    ...over,
  });
  const current = story(50, "05", { path: "/category/news/hello" });
  const read = (over: Record<string, Doc[]> = {}) => {
    const built = world({
      posts: [current],
      "tenant-settings": settings(publication),
      ...over,
    });
    return readSiteRoute(built.payload, scope, "/category/news/hello");
  };

  it("starts the breadcrumb at the Publication page", async () => {
    const found = await read();
    expect(found!.context.breadcrumbs).toEqual([
      { label: "Publication", href: "/publication" },
      { label: current.title },
    ]);
    expect(found!.context.publicationPage).toEqual({
      label: "Publication",
      href: "/publication",
    });
  });

  it.each([
    ["unset", null],
    ["not populated because it is unpublished", 80],
    ["a draft", { ...publication, _status: "draft" }],
    ["trashed", { ...publication, deletedAt: "2026-01-01" }],
    ["another company's", { ...publication, tenant: 2 }],
  ])("leaves the link out when the page is %s", async (_, page) => {
    const found = await read({ "tenant-settings": settings(page) });
    expect(found!.context.publicationPage).toBeNull();
    expect(found!.context.breadcrumbs).toEqual([{ label: current.title }]);
  });

  it("gives the Publication hero its All tab link", async () => {
    const found = await read({
      "detail-templates": [
        {
          id: 5,
          recordType: "category",
          tenant: liku,
          _status: "published",
          layout: [{ blockType: "publicationHero" }],
        },
      ],
      routes: [route("categories", { id: 60 }, "/category/news/hello", liku)],
      categories: [{ id: 60, name: "News" }],
    });
    expect(found!.context.publicationPage?.href).toBe("/publication");
    expect(found!.context.neighbours).toBeNull();
  });

  it("does not look for the Publication page where nothing links to it", async () => {
    const { payload, find } = world({
      "tenant-settings": settings(publication),
    });
    const found = await readSiteRoute(payload, scope, "/");
    expect(found!.context).toMatchObject({
      publicationPage: null,
      neighbours: null,
    });
    expect(find).toHaveBeenCalledTimes(2);
  });

  it("returns the company's posts on either side, with their links", async () => {
    const found = await read({
      posts: [
        current,
        story(51, "04"),
        story(52, "06"),
        story(53, "04", { _status: "draft" }),
        story(54, "06", { tenant: dku }),
      ],
    });
    expect(found!.context.neighbours).toMatchObject({
      previous: { id: 51 },
      next: { id: 52 },
    });
    expect(found!.context.links).toMatchObject({
      "posts:51": "/category/news/p51",
      "posts:52": "/category/news/p52",
    });
  });

  it("answers null at both ends for the only post", async () => {
    const found = await read();
    expect(found!.context.neighbours).toEqual({ previous: null, next: null });
  });
});

describe("readSiteRoute automatic lists", () => {
  type Listed = { items: (Doc & { doc?: { value: Doc } })[] };

  const job = (id: number, over: Doc = {}) => ({
    id,
    title: `Job ${id}`,
    path: `/career/j${id}`,
    status: "open",
    _status: "published",
    tenant: liku,
    ...over,
  });
  const post = (id: number, category: number, over: Doc = {}) => ({
    id,
    title: `Post ${id}`,
    path: `/category/news/p${id}`,
    primaryCategory: category,
    _status: "published",
    tenant: liku,
    ...over,
  });
  const page = (layout: Doc[], over: Record<string, Doc[]> = {}) => {
    const doc = {
      id: 12,
      path: "/lists",
      _status: "published",
      layout,
    };
    return world({
      routes: [route("shared-pages", doc, "/lists")],
      "shared-pages": [doc],
      ...over,
    });
  };
  const listsOf = async (payload: Payload, path = "/lists") =>
    (await readSiteRoute(payload, scope, path))!.layout as unknown as Listed[];
  const ids = (list: Listed) => list.items.map((item) => item.id);

  it("fills every product and solution, published and addressed", async () => {
    const { payload } = page(
      [
        { blockType: "productShowcase", source: "all" },
        { blockType: "solutionShowcase", source: "all" },
        { blockType: "productShowcase", source: "manual", items: [] },
      ],
      {
        products: [
          product(1),
          product(2, { _status: "draft" }),
          product(3, { path: "" }),
          product(4, { tenant: dku }),
        ],
      },
    );
    const [products, solutions, manual] = await listsOf(payload);
    expect(ids(products!)).toEqual([1, 4]);
    expect(ids(solutions!)).toEqual([25]);
    expect(manual!.items).toEqual([]);
  });

  it("lists every open job of the company", async () => {
    const jobs = [
      ...Array.from({ length: 12 }, (_, index) => job(index + 1)),
      job(20, { status: "closed" }),
      job(21, { closingDate: "2000-01-01T00:00:00.000Z" }),
      job(22, { tenant: dku }),
      job(23, { _status: "draft" }),
      job(24, { path: "" }),
    ];
    const { payload } = page(
      [
        { blockType: "jobListing" },
        { blockType: "jobShowcase", source: "latest", limit: 2 },
      ],
      { jobs },
    );
    const [listing, showcase] = await listsOf(payload);
    expect(ids(listing!)).toEqual(jobs.slice(0, 12).map((entry) => entry.id));
    expect(ids(showcase!)).toEqual([1, 2]);
  });

  it("leaves the job being read out of other opportunities", async () => {
    const { payload } = world({
      jobs: [job(30, { path: "/career/engineer" }), job(31), job(32)],
      "detail-templates": [
        {
          id: 3,
          recordType: "job",
          tenant: liku,
          _status: "published",
          layout: [{ blockType: "jobShowcase", source: "latest" }],
        },
      ],
    });
    const [others] = await listsOf(payload, "/career/engineer");
    expect(ids(others!)).toEqual([31, 32]);
  });

  it("gives each latest-post section its own categories and count", async () => {
    const { payload } = page(
      [
        { blockType: "postShowcase", source: "latest", limit: 2 },
        { blockType: "postShowcase", source: "latest", categories: [71] },
      ],
      {
        posts: [
          post(1, 70),
          post(2, 71),
          post(3, 70),
          post(4, 71, { tenant: dku }),
          post(5, 71, { _status: "draft" }),
          post(6, 71, { path: "" }),
        ],
      },
    );
    const [latest, picked] = await listsOf(payload);
    expect(latest!.items.map((item) => item.doc!.value.id)).toEqual([1, 2]);
    expect(picked!.items.map((item) => item.doc!.value.id)).toEqual([2]);
  });

  it("asks for the lists as a visitor, in the requested language", async () => {
    const { payload, find } = page([{ blockType: "jobListing" }]);
    await readSiteRoute(payload, scope, "/lists");
    expect(find.mock.calls.at(-1)?.[0]).toMatchObject({
      collection: "jobs",
      locale: "en",
      fallbackLocale: "en",
      draft: false,
      overrideAccess: false,
      select: {
        title: true,
        department: true,
        jobType: true,
        location: true,
      },
    });
  });
});

describe("handleSiteRoute", () => {
  const secret = "test-secret";
  const call = (query: string, token?: string) =>
    handleSiteRoute(
      new Request(`http://cms/api/site/route?${query}`, {
        headers: token ? { [SITE_PREVIEW_HEADER]: token } : {},
      }),
      async () => world().payload,
      secret,
    );
  const base = "tenant=likutelaga&locale=en";

  it("answers 200, 404 and 400", async () => {
    expect((await call(`${base}&path=/`)).status).toBe(200);
    expect((await call(`${base}&path=/nothing`)).status).toBe(404);
    expect((await call(`${base}&path=nothing`)).status).toBe(400);
    expect((await call(base)).status).toBe(400);
  });

  it("serves a draft only with a token for that read", async () => {
    const token = signPreviewToken(sitePreviewSubject(scope, "/"), secret);
    expect((await call(`${base}&path=/&draft=1`)).status).toBe(400);
    expect(
      (await call(`${base}&path=/our-products&draft=1`, token)).status,
    ).toBe(400);
    const ok = await call(`${base}&path=/&draft=1`, token);
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
  });
});

describe("readSiteRedirect", () => {
  const row = (from: string, to: Doc, tenant?: Doc, locale = "en") => ({
    from,
    to,
    tenant,
    locale,
  });
  const typed = (internalPath: string) => ({ type: "internal", internalPath });
  const picked = (value: Doc) => ({
    type: "reference",
    reference: { relationTo: "jobs", value },
  });
  const job = (over: Doc = {}) => ({
    id: 30,
    path: "/career/engineer",
    _status: "published",
    tenant: liku,
    ...over,
  });
  const read = (rows: Doc[], path = "/old") =>
    readSiteRedirect(world({ redirects: rows }).payload, scope, path);

  it("prefers the company's own redirect over the shared one", async () => {
    const found = await read([
      row("/old", typed("/shared")),
      row("/old", typed("/own"), liku),
    ]);
    expect(found).toEqual({
      ...scope,
      path: "/old",
      redirect: { to: "/own", status: 301 },
    });
  });

  it("follows a picked record to its path", async () => {
    const found = await read([row("/old", picked(job()))]);
    expect(found.redirect?.to).toBe("/career/engineer");
  });

  it.each([
    ["another company's redirect", [row("/old", typed("/x"), dku)]],
    ["another language", [row("/old", typed("/x"), undefined, "id")]],
    ["a hidden target", [row("/old", picked(job({ _status: "draft" })))]],
    ["no redirect at all", []],
  ])("answers nothing for %s", async (_, rows) => {
    expect((await read(rows)).redirect).toBeNull();
  });

  it("answers over HTTP with 200 or 400", async () => {
    const call = (query: string) =>
      handleSiteRedirect(
        new Request(`http://cms/api/site/redirect?${query}`),
        async () => world({ redirects: [] }).payload,
      );
    const base = "tenant=likutelaga&locale=en";
    expect((await call(`${base}&path=/old`)).status).toBe(200);
    expect((await call(`${base}&path=old`)).status).toBe(400);
    expect((await call("tenant=nobody&locale=en&path=/old")).status).toBe(400);
  });
});
