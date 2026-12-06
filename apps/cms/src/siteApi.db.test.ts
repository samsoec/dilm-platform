import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import type { Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { SitePostListing } from "@dilm/shared-types";

import { PRIVACY_POLICY_VERSION_START } from "./consent/privacyPolicyVersion";
import { findPublished, readSiteJob, readSiteTenant } from "./siteApi";
import { readSiteLayout } from "./siteLayout";
import { SITE_ROUTE_MAX_READS, readSiteRoute } from "./siteRoute";
import { readSiteSitemap } from "./siteSitemap";
import { handleSiteIrDocuments } from "./siteIrDocuments";
import { handleSitePosts } from "./sitePosts";
import { seedTenants } from "./seed/tenants";

const PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 10 10] >>\nendobj\nxref\n0 1\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R >>\n%%EOF\n",
);

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const database = process.env.SEED_TEST_DATABASE;

describe.skipIf(!database)(
  "site API reads against a scratch database",
  { timeout: 600_000 },
  () => {
    let payload: Payload;
    let storage: Server;
    const tenantId: Record<string, number> = {};

    const createIr = (
      tenant: string,
      title: string,
      status: "draft" | "published",
      locale = "en",
      documentType = "annual-report",
      publishedDate = "2025-01-01T00:00:00.000Z",
    ) =>
      payload.create({
        collection: "ir-documents",
        data: {
          tenant: tenantId[tenant],
          title,
          documentType,
          locale,
          publishedDate,
          _status: status,
        } as never,
        file: {
          data: PDF,
          mimetype: "application/pdf",
          name: `${title}.pdf`,
          size: PDF.length,
        },
        draft: status === "draft",
        overrideAccess: true,
      });

    beforeAll(async () => {
      if (database === "dilm") {
        throw new Error("Refusing to seed the shared dev database.");
      }
      storage = createServer((request, response) => {
        request.resume();
        request.on("end", () => {
          response.statusCode = 200;
          response.setHeader("ETag", '"site-api-test"');
          response.end();
        });
      });
      await new Promise<void>((resolve) =>
        storage.listen(0, "127.0.0.1", resolve),
      );
      process.env.DATABASE_NAME = database;
      process.env.S3_ENDPOINT = `http://127.0.0.1:${(storage.address() as AddressInfo).port}`;
      process.env.S3_ACCESS_KEY_ID = "test";
      process.env.S3_SECRET_ACCESS_KEY = "test";
      const { getPayload } = await import("payload");
      const { default: config } = await import("./payload.config");
      payload = await getPayload({ config });
      await seedTenants(payload);
      const { docs } = await payload.find({
        collection: "tenants",
        pagination: false,
      });
      for (const tenant of docs) tenantId[tenant.slug] = tenant.id;
      for (const slug of ["likutelaga", "duniakimia"]) {
        await payload.create({
          collection: "tenant-settings",
          data: {
            tenant: tenantId[slug],
            siteName: `${slug} site`,
            privacyPolicyVersion: PRIVACY_POLICY_VERSION_START,
            analyticsId:
              slug === "likutelaga" ? "G-LIKU123456" : "G-DUNIA12345",
            defaultSeo: {
              title: `${slug} title`,
              description: `${slug} blurb`,
            },
          } as never,
          overrideAccess: true,
        });
      }
    }, 600_000);

    afterAll(async () => {
      await payload?.destroy();
      await new Promise((resolve) => storage?.close(resolve));
    });

    it("returns the SEO defaults and analytics ID of one tenant", async () => {
      const tenant = await readSiteTenant(payload, {
        tenant: "likutelaga",
        locale: "en",
      });
      expect(tenant).toEqual({
        tenant: "likutelaga",
        locale: "en",
        seo: {
          title: "likutelaga title",
          description: "likutelaga blurb",
          ogImageUrl: null,
        },
        analyticsId: "G-LIKU123456",
      });
    });

    it("never returns another tenant's settings", async () => {
      const tenant = await readSiteTenant(payload, {
        tenant: "duniakimia",
        locale: "en",
      });
      expect(tenant?.analyticsId).toBe("G-DUNIA12345");
      expect(tenant?.seo.title).toBe("duniakimia title");
    });

    it("answers null for a tenant with no settings", async () => {
      expect(
        await readSiteTenant(payload, { tenant: "indoacid", locale: "en" }),
      ).toBeNull();
    });

    it("returns the title of a published job of that tenant only", async () => {
      const job = (title: string, status: "draft" | "published") =>
        payload.create({
          collection: "jobs",
          data: {
            tenant: tenantId.likutelaga,
            title,
            slug: title.toLowerCase().replaceAll(" ", "-"),
            _status: status,
          } as never,
          draft: status === "draft",
          overrideAccess: true,
        });
      const published = await job("Process Engineer", "published");
      const draft = await job("Secret Role", "draft");
      const read = (id: number, tenant = "likutelaga", locale = "en") =>
        readSiteJob(payload, { tenant, locale } as never, id);

      expect(await read(published.id)).toMatchObject({
        id: published.id,
        title: "Process Engineer",
      });
      expect(await read(published.id, "likutelaga", "id")).toMatchObject({
        title: "Process Engineer",
      });
      expect(await read(published.id, "duniakimia")).toBeNull();
      expect(await read(draft.id)).toBeNull();
      expect(await read(2_000_000_000)).toBeNull();
      await payload.update({
        collection: "jobs",
        id: published.id,
        data: { _status: "draft" } as never,
        overrideAccess: true,
      });
      expect(await read(published.id)).toBeNull();
    });

    it("reads one tenant's layout with locale-free links and its logo", async () => {
      const scope = { tenant: "likutelaga", locale: "id" } as const;
      const logo = await payload.create({
        collection: "media",
        data: { tenant: tenantId.likutelaga, alt: "Liku logo" } as never,
        file: {
          data: PNG,
          mimetype: "image/png",
          name: "liku-logo.png",
          size: PNG.length,
        },
        overrideAccess: true,
      });
      const page = await payload.create({
        collection: "pages",
        data: {
          tenant: tenantId.likutelaga,
          title: "Overview",
          slug: "overview",
          _status: "published",
        } as never,
        overrideAccess: true,
      });
      await payload.create({
        collection: "header",
        data: {
          tenant: tenantId.likutelaga,
          navItems: [
            {
              type: "link",
              link: {
                type: "reference",
                reference: { relationTo: "pages", value: page.id },
                label: "Overview",
              },
            },
          ],
        } as never,
        overrideAccess: true,
      });
      const settings = await payload.find({
        collection: "tenant-settings",
        where: { tenant: { equals: tenantId.likutelaga } },
        overrideAccess: true,
      });
      await payload.update({
        collection: "tenant-settings",
        id: settings.docs[0]!.id,
        data: { brand: { logoOnLight: logo.id } } as never,
        overrideAccess: true,
      });

      const layout = await readSiteLayout(payload, scope);

      expect(layout.header.navItems).toEqual([
        {
          type: "link",
          link: { label: "Overview", href: "/overview", newTab: false },
        },
      ]);
      expect(layout.footer.linkColumns).toEqual([]);
      expect(layout.brand.logoOnLight).toMatchObject({
        id: logo.id,
        alt: "Liku logo",
      });
      const other = await readSiteLayout(payload, {
        tenant: "duniakimia",
        locale: "en",
      });
      expect(other.header.navItems).toEqual([]);
      expect(other.brand.logoOnLight).toBeNull();
    });

    it("resolves routes with populated cards in at most three reads", async () => {
      const scope = { tenant: "likutelaga", locale: "en" } as const;
      const create = (collection: string, data: object, draft = false) =>
        payload.create({
          collection,
          data: { _status: draft ? "draft" : "published", ...data },
          draft,
          overrideAccess: true,
        } as never) as unknown as Promise<{ id: number }>;
      const image = await payload.create({
        collection: "media",
        data: { tenant: tenantId.likutelaga, alt: "Card" } as never,
        file: {
          data: PNG,
          mimetype: "image/png",
          name: "card.png",
          size: PNG.length,
        },
        overrideAccess: true,
      });
      const sheet = await payload.create({
        collection: "documents",
        data: { tenant: tenantId.likutelaga, title: "Sheet" } as never,
        file: {
          data: PDF,
          mimetype: "application/pdf",
          name: "sheet.pdf",
          size: PDF.length,
        },
        overrideAccess: true,
      });
      const base = await create("shared-pages", {
        title: "Our Products",
        slug: "our-products",
      });
      const homeless = await create("products", {
        tenant: tenantId.likutelaga,
        name: "Early",
        slug: "early",
      });
      await create("shared-pages", {
        title: "Early group",
        slug: "early-group",
        layout: [
          {
            blockType: "productShowcase",
            heading: { align: "center" },
            source: "manual",
            items: [homeless.id],
            cardStyle: "imageCard",
          },
        ],
      });
      const early = await readSiteRoute(payload, scope, "/early-group");
      expect(early!.layout[0]).toMatchObject({ items: [] });
      expect(early!.context.links).toEqual({});
      await payload.updateGlobal({
        slug: "site-routing",
        data: { productsPage: base.id } as never,
        overrideAccess: true,
      });
      const product = await create("products", {
        tenant: tenantId.likutelaga,
        name: "Alum",
        slug: "alum",
        image: image.id,
        pdsFile: sheet.id,
      });
      const hidden = await create(
        "products",
        { tenant: tenantId.likutelaga, name: "Secret", slug: "secret" },
        true,
      );
      const category = await create("categories", {
        name: "News",
        slug: "news",
      });
      const post = await create("posts", {
        tenant: tenantId.likutelaga,
        title: "Hello",
        slug: "hello",
        primaryCategory: category.id,
        coverImage: image.id,
      });
      const other = await create("posts", {
        tenant: tenantId.likutelaga,
        title: "Other",
        slug: "other",
        primaryCategory: category.id,
      });
      const job = await create("jobs", {
        tenant: tenantId.duniakimia,
        title: "Chemist",
        slug: "chemist",
      });
      const career = await create("pages", {
        tenant: tenantId.duniakimia,
        title: "Career",
        slug: "career",
      });
      const settings = await payload.find({
        collection: "tenant-settings",
        where: { tenant: { equals: tenantId.duniakimia } },
        overrideAccess: true,
      });
      await payload.update({
        collection: "tenant-settings",
        id: settings.docs[0]!.id,
        data: { routing: { careerPage: career.id } } as never,
        overrideAccess: true,
      });
      await create("shared-pages", {
        title: "Group",
        slug: "group",
        layout: [
          {
            blockType: "publicationHero",
            backgroundImage: image.id,
            heading: { align: "center" },
            categories: [category.id],
          },
          {
            blockType: "productShowcase",
            heading: { align: "center" },
            source: "manual",
            items: [product.id],
            cardStyle: "imageCard",
            buttons: [
              {
                style: "primary",
                link: {
                  type: "reference",
                  label: "Job",
                  reference: { relationTo: "jobs", value: job.id },
                },
              },
            ],
          },
          {
            blockType: "postShowcase",
            heading: { align: "center" },
            source: "manual",
            layout: "carousel",
            items: [{ doc: { relationTo: "posts", value: post.id } }],
          },
        ],
      });
      await create("shared-detail-templates", {
        recordType: "product",
        layout: [{ blockType: "recordHero", blockName: "{title} hero" }],
      });

      const find = vi.spyOn(payload, "find");
      const reads = () =>
        find.mock.calls.filter(
          ([args]) => !(args as { currentDepth?: number }).currentDepth,
        ).length;

      const shared = await readSiteRoute(payload, scope, "/group");
      expect(reads()).toBe(3);
      expect(shared!.context.publicationPage).toBeNull();
      const [hero, products, posts] = shared!.layout as unknown as Record<
        string,
        never
      >[];
      expect(hero!.categories).toMatchObject([
        { id: category.id, name: "News" },
      ]);
      expect(shared!.context.links).toHaveProperty(
        `categories:${category.id}`,
        "/category/news",
      );
      expect(products!.items).toMatchObject([
        { id: product.id, name: "Alum", image: { alt: "Card" } },
      ]);
      expect((products!.items as unknown[]).length).toBe(1);
      expect(posts!.items).toMatchObject([
        {
          doc: {
            value: {
              title: "Hello",
              coverImage: { alt: "Card" },
              primaryCategory: { name: "News" },
            },
          },
        },
      ]);
      expect(shared!.context.links).toMatchObject({
        [`products:${product.id}`]: "/our-products/alum",
        [`posts:${post.id}`]: "/category/news/hello",
        [`jobs:${job.id}`]: expect.stringMatching(
          /^https:\/\/.+\/career\/chemist$/,
        ),
      });
      expect(JSON.stringify(shared)).not.toContain("Secret");

      find.mockClear();
      const record = await readSiteRoute(payload, scope, "/our-products/alum");
      expect(reads()).toBe(3);
      expect(record).toMatchObject({
        kind: "product",
        doc: {
          name: "Alum",
          image: { alt: "Card" },
          pdsFile: { title: "Sheet" },
          tenant: { slug: "likutelaga" },
        },
        context: {
          breadcrumbs: [
            { label: "Our Products", href: "/our-products" },
            { label: "Alum" },
          ],
        },
      });
      expect(record!.layout[0]).toMatchObject({ blockName: "Alum hero" });
      find.mockRestore();

      expect(
        await readSiteRoute(payload, scope, "/our-products/secret"),
      ).toBeNull();
      expect(
        await readSiteRoute(payload, scope, "/our-products/secret", {
          draft: true,
        }),
      ).toMatchObject({ kind: "product", doc: { id: hidden.id } });
      expect(
        await readSiteRoute(payload, scope, "/category/news/hello"),
      ).toBeNull();
      await create("detail-templates", {
        tenant: tenantId.likutelaga,
        recordType: "post",
        layout: [
          {
            blockType: "postArticle",
            highlights: { items: [post.id, other.id] },
          },
        ],
      });
      const article = await readSiteRoute(
        payload,
        scope,
        "/category/news/hello",
      );
      expect(article).toMatchObject({
        kind: "post",
        context: { publicationPage: null, breadcrumbs: [{ label: "Hello" }] },
      });
      expect(
        (
          article!.layout[0] as unknown as {
            highlights: { items: { id: number }[] };
          }
        ).highlights.items.map((item) => item.id),
      ).toEqual([other.id]);
      expect(
        await readSiteRoute(
          payload,
          { tenant: "duniakimia", locale: "en" },
          "/category/news/hello",
        ),
      ).toBeNull();

      await payload.update({
        collection: "products",
        id: product.id,
        data: { name: "Alum next" } as never,
        draft: true,
        overrideAccess: true,
      });
      const preview = await readSiteRoute(payload, scope, "/group", {
        draft: true,
      });
      expect(preview!.context.links).toHaveProperty(`products:${product.id}`);
    });

    it("returns public company details in at most the read limit", async () => {
      const settings = await payload.find({
        collection: "tenant-settings",
        where: { tenant: { equals: tenantId.duniakimia } },
        overrideAccess: true,
      });
      const cover = await payload.create({
        collection: "media",
        data: { tenant: tenantId.duniakimia, alt: "Cover" } as never,
        file: {
          data: PNG,
          mimetype: "image/png",
          name: "cover.png",
          size: PNG.length,
        },
        overrideAccess: true,
      });
      const save = (data: object, locale: "en" | "id" = "en") =>
        payload.update({
          collection: "tenant-settings",
          id: settings.docs[0]!.id,
          data: data as never,
          locale,
          overrideAccess: true,
        });
      await save({
        brand: { legalName: "PT Dunia", address: "Main street" },
        contactEmails: [{ value: "hello@example.test" }],
        recruiterEmail: "recruiter@example.test",
        profile: {
          coverImage: cover.id,
          mapLocation: { latitude: -7.2, longitude: 112.7 },
        },
      });
      await save(
        { siteName: "Situs Dunia", brand: { address: "Jalan utama" } },
        "id",
      );
      await payload.create({
        collection: "shared-pages",
        data: {
          title: "Companies",
          slug: "companies",
          _status: "published",
          layout: [
            {
              blockType: "entityContacts",
              heading: { align: "center" },
              source: "others",
            },
          ],
        } as never,
        overrideAccess: true,
      });

      const find = vi.spyOn(payload, "find");
      const page = await readSiteRoute(
        payload,
        { tenant: "likutelaga", locale: "id" },
        "/companies",
      );
      expect(
        find.mock.calls.filter(
          ([args]) => !(args as { currentDepth?: number }).currentDepth,
        ).length,
      ).toBeLessThanOrEqual(SITE_ROUTE_MAX_READS);
      find.mockRestore();

      const others = [tenantId.duniakimia, tenantId.indoacid].sort(
        (a, b) => a! - b!,
      );
      expect(page!.layout[0]).toMatchObject({ entities: others });
      expect(
        page!.context.companies[String(tenantId.duniakimia)],
      ).toMatchObject({
        slug: "duniakimia",
        brand: { legalName: "PT Dunia", address: "Jalan utama" },
        contact: { emails: ["hello@example.test"], phones: [] },
        profile: {
          coverImage: { alt: "Cover" },
          mapLocation: { latitude: -7.2, longitude: 112.7 },
        },
      });
      expect(JSON.stringify(page)).not.toContain("recruiter");
    });

    it("fills automatic lists within the read limit", async () => {
      const create = (collection: string, data: object, draft = false) =>
        payload.create({
          collection,
          data: { _status: draft ? "draft" : "published", ...data },
          draft,
          overrideAccess: true,
        } as never) as unknown as Promise<{ id: number }>;
      const own = tenantId.likutelaga;
      const solutionsPage = await create("shared-pages", {
        title: "Our Solutions",
        slug: "our-solutions",
      });
      await payload.updateGlobal({
        slug: "site-routing",
        data: { solutionsPage: solutionsPage.id } as never,
        overrideAccess: true,
      });
      const careers = await create("pages", {
        tenant: own,
        title: "Careers",
        slug: "careers",
      });
      const settings = await payload.find({
        collection: "tenant-settings",
        where: { tenant: { equals: own } },
        overrideAccess: true,
      });
      await payload.update({
        collection: "tenant-settings",
        id: settings.docs[0]!.id,
        data: { routing: { careerPage: careers.id } } as never,
        overrideAccess: true,
      });
      await create("products", {
        tenant: tenantId.duniakimia,
        name: "Listed product",
        slug: "listed-product",
      });
      await create(
        "products",
        { tenant: own, name: "Draft product", slug: "draft-product" },
        true,
      );
      await create("solutions", {
        tenant: own,
        name: "Listed solution",
        slug: "listed-solution",
      });
      const job = (title: string, more: object = {}) =>
        create("jobs", {
          tenant: own,
          title,
          slug: title.toLowerCase().replaceAll(" ", "-"),
          ...more,
        });
      const older = await job("Older role", {
        postedDate: "2025-01-01T00:00:00.000Z",
        department: "Lab",
        location: "Gresik",
      });
      const newer = await job("Newer role", {
        postedDate: "2025-02-01T00:00:00.000Z",
      });
      await job("Closed role", { status: "closed" });
      await job("Expired role", { closingDate: "2025-01-01T00:00:00.000Z" });
      await create("jobs", {
        tenant: tenantId.duniakimia,
        title: "Foreign role",
        slug: "foreign-role",
      });
      const topic = await create("categories", {
        name: "Topic",
        slug: "topic",
      });
      const aside = await create("categories", {
        name: "Aside",
        slug: "aside",
      });
      const story = (title: string, category: number, day: string) =>
        create("posts", {
          tenant: own,
          title,
          slug: title.toLowerCase().replaceAll(" ", "-"),
          primaryCategory: category,
          publishedAt: `2030-01-${day}T00:00:00.000Z`,
        });
      await story("Topic old", topic.id, "01");
      await story("Topic new", topic.id, "02");
      await story("Aside newest", aside.id, "03");
      await create("posts", {
        tenant: tenantId.duniakimia,
        title: "Foreign story",
        slug: "foreign-story",
        primaryCategory: topic.id,
        publishedAt: "2031-01-01T00:00:00.000Z",
      });
      const latest = {
        blockType: "postShowcase",
        heading: { align: "center" },
        source: "latest",
        layout: "carousel",
      };
      await create("pages", {
        tenant: own,
        title: "Lists",
        slug: "lists",
        layout: [
          {
            blockType: "productShowcase",
            heading: { align: "center" },
            source: "all",
            cardStyle: "imageCard",
          },
          {
            blockType: "solutionShowcase",
            heading: { align: "center" },
            source: "all",
            cardStyle: "imageCard",
          },
          {
            blockType: "jobShowcase",
            heading: { align: "center" },
            source: "latest",
            limit: 1,
          },
          { blockType: "jobListing", heading: { align: "left" } },
          { ...latest, limit: 2 },
          { ...latest, limit: 1, categories: [topic.id] },
        ],
      });

      const find = vi.spyOn(payload, "find");
      const page = await readSiteRoute(
        payload,
        { tenant: "likutelaga", locale: "id" },
        "/lists",
      );
      expect(
        find.mock.calls.filter(
          ([args]) => !(args as { currentDepth?: number }).currentDepth,
        ).length,
      ).toBeLessThanOrEqual(SITE_ROUTE_MAX_READS);
      find.mockRestore();

      const publication = await create("pages", {
        tenant: own,
        title: "Publication",
        slug: "publication",
      });
      await payload.update({
        collection: "tenant-settings",
        id: settings.docs[0]!.id,
        data: {
          routing: {
            careerPage: careers.id,
            publicationPage: publication.id,
          },
        } as never,
        overrideAccess: true,
      });
      const postFind = vi.spyOn(payload, "find");
      const middle = await readSiteRoute(
        payload,
        { tenant: "likutelaga", locale: "en" },
        "/category/topic/topic-new",
      );
      expect(
        postFind.mock.calls.filter(
          ([args]) => !(args as { currentDepth?: number }).currentDepth,
        ).length,
      ).toBeLessThanOrEqual(SITE_ROUTE_MAX_READS);
      postFind.mockRestore();
      expect(middle!.context.breadcrumbs).toEqual([
        { label: "Publication", href: "/publication" },
        { label: "Topic new" },
      ]);
      expect(middle!.context.publicationPage).toEqual({
        label: "Publication",
        href: "/publication",
      });
      expect(middle!.context.neighbours).toMatchObject({
        previous: { title: "Topic old" },
        next: { title: "Aside newest" },
      });

      const [products, solutions, showcase, listing, two, one] = page!
        .layout as unknown as { items: Record<string, unknown>[] }[];
      const names = products!.items.map((item) => item.name);
      expect(names).toContain("Listed product");
      expect(names).not.toContain("Draft product");
      expect(solutions!.items.map((item) => item.name)).toEqual([
        "Listed solution",
      ]);
      expect(showcase!.items.map((item) => item.id)).toEqual([newer.id]);
      expect(listing!.items.map((item) => item.id)).toEqual([
        newer.id,
        older.id,
      ]);
      expect(listing!.items[1]).toMatchObject({
        title: "Older role",
        department: "Lab",
        location: "Gresik",
      });
      const titles = (items: Record<string, unknown>[]) =>
        items
          .map((item) => (item.doc as { value: { title: string } }).value)
          .map((post) => post.title);
      expect(titles(two!.items)).toEqual(["Aside newest", "Topic new"]);
      expect(titles(one!.items)).toEqual(["Topic new"]);
      expect(page!.context.links).toHaveProperty(
        `jobs:${newer.id}`,
        "/careers/newer-role",
      );
      const routes = await payload.find({
        collection: "routes",
        where: { path: { equals: "/lists" } },
        overrideAccess: true,
      });
      expect(routes.docs[0]!.refs).toEqual(
        expect.arrayContaining([
          "list:jobs",
          "list:posts",
          "list:products",
          "list:solutions",
        ]),
      );
    });

    it("searches and pages one company's published posts", async () => {
      const create = (collection: string, data: object, draft = false) =>
        payload.create({
          collection,
          data: { _status: draft ? "draft" : "published", ...data },
          draft,
          overrideAccess: true,
        } as never) as unknown as Promise<{ id: number }>;
      const desk = await create("categories", { name: "Desk", slug: "desk" });
      const other = await create("categories", {
        name: "Elsewhere",
        slug: "elsewhere",
      });
      const post = (
        title: string,
        day: string,
        more: Record<string, unknown> = {},
        draft = false,
      ) =>
        create(
          "posts",
          {
            tenant: tenantId.likutelaga,
            title,
            slug: title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
            primaryCategory: desk.id,
            publishedAt: `2020-01-${day}T00:00:00.000Z`,
            ...more,
          },
          draft,
        );
      const oldest = await post("Quartz oldest", "01");
      await post("Excerpt only", "02", { excerpt: "About QUARTZ mining" });
      await post("Quartz elsewhere", "03", { primaryCategory: other.id });
      await post("Quartz draft", "04", {}, true);
      await post("Quartz foreign", "05", { tenant: tenantId.duniakimia });
      const translated = await post("Quartz newest", "06");
      await payload.update({
        collection: "posts",
        id: translated.id,
        locale: "id",
        data: {
          title: "Kuarsa terbaru",
          slug: "kuarsa-terbaru",
          _status: "published",
        } as never,
        overrideAccess: true,
      });

      const listing = async (query: string, locale = "en") => {
        const response = await handleSitePosts(
          new Request(
            `http://cms.invalid/api/site/posts?tenant=likutelaga&locale=${locale}&${query}`,
          ),
          async () => payload,
        );
        const { data } = (await response.json()) as { data: SitePostListing };
        return {
          ...data,
          lead: data.featured?.title ?? null,
          titles: data.items.map((item) => item.title),
        };
      };
      const inDesk = `source=currentCategory&category=${desk.id}`;
      const mine = `source=categories&category=${desk.id},${other.id}`;

      const searched = await listing(`${mine}&q=quartz`);
      expect(searched.lead).toBeNull();
      expect(searched.total).toBe(4);
      expect(searched.titles).toEqual([
        "Quartz newest",
        "Quartz elsewhere",
        "Excerpt only",
        "Quartz oldest",
      ]);
      expect(searched.links[`posts:${oldest.id}`]).toContain("quartz-oldest");

      expect((await listing(`${inDesk}&q=quartz`)).titles).toEqual([
        "Quartz newest",
        "Excerpt only",
        "Quartz oldest",
      ]);
      expect(
        (await listing(`${mine}&q=quartz&pageSize=3&page=2`)).titles,
      ).toEqual(["Quartz oldest"]);
      expect((await listing(`${mine}&q=%25`)).total).toBe(0);
      expect(await listing(`${mine}&q=zzz`)).toMatchObject({
        total: 0,
        titles: [],
        featured: null,
      });
      expect((await listing(`${mine}&q=kuarsa`, "id")).titles).toEqual([
        "Kuarsa terbaru",
      ]);
      expect((await listing(`${mine}&q=quartz`, "id")).total).toBe(3);

      const first = await listing(`${inDesk}&pageSize=1`);
      expect([first.lead, first.titles, first.pageCount]).toEqual([
        "Quartz newest",
        ["Excerpt only"],
        2,
      ]);
      const picked = await listing(`${inDesk}&featured=${oldest.id}`);
      expect([picked.lead, picked.titles]).toEqual([
        "Quartz oldest",
        ["Quartz newest", "Excerpt only"],
      ]);
      const second = await listing(`${inDesk}&pageSize=1&page=2`);
      expect([second.lead, second.titles]).toEqual([null, ["Quartz oldest"]]);

      const everything = await listing("source=all&pageSize=50&q=foreign");
      expect(everything.titles).toEqual([]);
      expect((await listing("source=currentCategory")).total).toBe(0);
    });

    it("lists only published, non-trashed IR documents of the tenant and locale", async () => {
      await createIr("likutelaga", "Live", "published");
      await createIr("likutelaga", "Draft only", "draft");
      const trashed = await createIr("likutelaga", "Trashed", "published");
      await payload.update({
        collection: "ir-documents",
        id: trashed.id,
        data: { deletedAt: new Date().toISOString() },
        trash: true,
        overrideAccess: true,
      });
      await createIr("likutelaga", "Indonesian", "published", "id");
      await createIr("duniakimia", "Other tenant", "published");

      const { docs } = await findPublished(payload, "ir-documents", {
        tenant: "likutelaga",
        locale: "en",
      });
      expect(docs.map((doc) => doc.title)).toEqual(["Live"]);
    });

    describe("the investor documents read", () => {
      const read = async (query: string) => {
        const response = await handleSiteIrDocuments(
          new Request(`http://cms.invalid/api/site/ir-documents?${query}`),
          async () => payload,
        );
        return { response, body: await response.json() };
      };

      it("returns published documents of the types, newest first", async () => {
        await createIr(
          "duniakimia",
          "Old report",
          "published",
          "en",
          "news",
          "2020-01-01T00:00:00.000Z",
        );
        await createIr(
          "duniakimia",
          "New report",
          "published",
          "en",
          "news",
          "2024-06-01T00:00:00.000Z",
        );
        await createIr(
          "duniakimia",
          "Mid sustainability",
          "published",
          "en",
          "sustainability-report",
          "2022-01-01T00:00:00.000Z",
        );
        await createIr(
          "duniakimia",
          "Other type",
          "published",
          "en",
          "public-disclosure",
        );
        await createIr("duniakimia", "Draft news", "draft", "en", "news");
        const trashed = await createIr(
          "duniakimia",
          "Trashed news",
          "published",
          "en",
          "news",
        );
        await payload.update({
          collection: "ir-documents",
          id: trashed.id,
          data: { deletedAt: new Date().toISOString() },
          trash: true,
          overrideAccess: true,
        });
        await createIr(
          "duniakimia",
          "Indonesian news",
          "published",
          "id",
          "news",
        );
        await createIr(
          "likutelaga",
          "Other tenant news",
          "published",
          "en",
          "news",
        );

        const { response, body } = await read(
          "tenant=duniakimia&locale=en&types=news,sustainability-report",
        );
        expect(response.status).toBe(200);
        expect(
          body.data.items.map((item: { title: string }) => item.title),
        ).toEqual(["New report", "Mid sustainability", "Old report"]);
        expect(body.data.items[0]).toMatchObject({
          documentType: "news",
          publishedDate: "2024-06-01T00:00:00.000Z",
          summary: null,
          coverImage: null,
          filesize: PDF.length,
        });
        expect(body.data.items[0].url).toEqual(expect.stringContaining(".pdf"));
        expect(body.data.items[0].filename).toEqual(
          expect.stringContaining(".pdf"),
        );
      });

      it.each([
        ["an unknown tenant", "tenant=nobody&locale=en&types=news", /tenant/],
        [
          "an unknown language",
          "tenant=duniakimia&locale=fr&types=news",
          /locale/,
        ],
        [
          "an unknown type",
          "tenant=duniakimia&locale=en&types=news,prospectus",
          /prospectus/,
        ],
        ["missing types", "tenant=duniakimia&locale=en", /types is required/],
        [
          "empty types",
          "tenant=duniakimia&locale=en&types=",
          /types is required/,
        ],
      ])("rejects %s with a clear error", async (_name, query, message) => {
        const { response, body } = await read(query);
        expect(response.status).toBe(400);
        expect(body.error.code).toBe("bad-request");
        expect(body.error.message).toMatch(message);
      });

      it("returns the cover image with its width ladder", async () => {
        const cover = await payload.create({
          collection: "media",
          data: { tenant: tenantId.likutelaga, alt: "Cover alt" } as never,
          file: {
            data: PNG,
            mimetype: "image/png",
            name: "ir-cover.png",
            size: PNG.length,
          },
          overrideAccess: true,
        });
        await payload.create({
          collection: "ir-documents",
          data: {
            tenant: tenantId.likutelaga,
            title: "With cover",
            documentType: "sustainability-report",
            locale: "en",
            publishedDate: "2025-03-01T00:00:00.000Z",
            summary: "A summary",
            coverImage: cover.id,
            _status: "published",
          } as never,
          file: {
            data: PDF,
            mimetype: "application/pdf",
            name: "with-cover.pdf",
            size: PDF.length,
          },
          overrideAccess: true,
        });
        const { body } = await read(
          "tenant=likutelaga&locale=en&types=sustainability-report",
        );
        const [item] = body.data.items;
        expect(item).toMatchObject({
          title: "With cover",
          summary: "A summary",
          coverImage: {
            id: cover.id,
            alt: "Cover alt",
            mimeType: "image/png",
            sizes: expect.any(Object),
          },
        });
        expect(item.coverImage.url).toEqual(expect.any(String));
      });
    });

    it("lists each company's own and shared pages in its sitemap", async () => {
      const create = (collection: string, data: object, draft = false) =>
        payload.create({
          collection,
          data: { _status: draft ? "draft" : "published", ...data },
          draft,
          overrideAccess: true,
        } as never) as unknown as Promise<{ id: number }>;
      const shared = await create("shared-pages", {
        title: "Sitemap terms",
        slug: "sitemap-terms",
      });
      await payload.update({
        collection: "shared-pages",
        id: shared.id,
        locale: "id",
        data: { title: "Syarat", slug: "sitemap-syarat" } as never,
        overrideAccess: true,
      });
      for (const tenant of ["likutelaga", "duniakimia"]) {
        await create("pages", {
          tenant: tenantId[tenant],
          title: `Investor ${tenant}`,
          slug: `sitemap-${tenant}`,
        });
      }
      await create(
        "pages",
        {
          tenant: tenantId.likutelaga,
          title: "Unseen",
          slug: "sitemap-draft",
        },
        true,
      );
      await create("pages", {
        tenant: tenantId.likutelaga,
        title: "Container",
        slug: "sitemap-container",
        redirectTo: {
          type: "reference",
          reference: {
            relationTo: "shared-pages",
            value: shared.id,
          },
        },
      });
      await create("jobs", {
        tenant: tenantId.likutelaga,
        title: "Closed role",
        slug: "sitemap-closed",
        closingDate: "2020-01-01T00:00:00.000Z",
        status: "closed",
      });
      const paths = async (tenant: "likutelaga" | "duniakimia") => {
        const found = await readSiteSitemap(payload, { tenant, locale: "en" });
        return found!.entries.filter((entry) =>
          entry.path.includes("sitemap-"),
        );
      };
      const withoutTemplate = await paths("likutelaga");
      expect(withoutTemplate.map((entry) => entry.path)).not.toContainEqual(
        expect.stringContaining("sitemap-closed"),
      );
      const template = await payload.find({
        collection: "detail-templates",
        where: {
          and: [
            { tenant: { equals: tenantId.likutelaga } },
            { recordType: { equals: "job" } },
          ],
        },
        overrideAccess: true,
      });
      if (template.docs[0]) {
        await payload.update({
          collection: "detail-templates",
          id: template.docs[0].id,
          data: { _status: "published" } as never,
          overrideAccess: true,
        });
      } else {
        await create("detail-templates", {
          tenant: tenantId.likutelaga,
          recordType: "job",
        });
      }

      const liku = await paths("likutelaga");
      expect(liku.map((entry) => entry.path)).toEqual([
        expect.stringContaining("sitemap-closed"),
        "/sitemap-likutelaga",
        "/sitemap-terms",
      ]);
      expect(liku.at(-1)!.alternates).toEqual({
        en: "/sitemap-terms",
        id: "/sitemap-syarat",
      });
      expect((await paths("duniakimia")).map((entry) => entry.path)).toEqual([
        "/sitemap-duniakimia",
        "/sitemap-terms",
      ]);
    });
  },
);
