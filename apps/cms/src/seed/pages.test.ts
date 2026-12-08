import type { DataTableBlock } from "@dilm/shared-types";

import {
  MAX_DATA_TABLE_COLUMNS,
  MAX_DATA_TABLE_ROWS,
} from "../blocks/dataTable";
import { INVESTOR_TABLES } from "./investorTables";
import {
  MAP_CARD_POSITIONS,
  MAX_LAYOUT_BLOCKS,
  PROVINCE_CODES,
  TENANT_NAMES,
  TENANT_SLUGS,
  tokenProblem,
  type TenantSlug,
} from "@dilm/shared-types";
import { describe, expect, it } from "vitest";

import { isPlainOrItalic } from "../admin/footerSections";
import { isConsentEmpty } from "../blocks/consentForm";
import { pageBlocks } from "../blocks";
import {
  awardsLayout,
  careerLayout,
  CATEGORY_SEED,
  categoryTemplate,
  contactLayout,
  homeLayout,
  investorLayout,
  investorContactLayout,
  investorTableLayout,
  investorReportsLayout,
  jobTemplate,
  journeyLayout,
  legalLayout,
  managementLayout,
  overviewLayout,
  postTemplate,
  productsLayout,
  productTemplate,
  publicationLayout,
  siteMessages,
  solutionsLayout,
  solutionTemplate,
  sustainabilityLayout,
  type SeedContext,
} from "./pageContent";
import { linkedPageIds } from "../siteMessages";
import { isMapsEmbed } from "../validation";
import { SEED_MAPS_EMBEDS } from "./pages";

const ctx = (tenant?: TenantSlug): SeedContext => ({
  image: 1,
  tenants: { indoacid: 1, duniakimia: 2, likutelaga: 3 },
  categories: {
    "company-news": 10,
    "events-and-activities": 11,
    sustainability: 12,
  },
  tenant,
});

const types = (blocks: { blockType: string }[]) =>
  blocks.map(({ blockType }) => blockType);

const registered = new Set(pageBlocks.map(({ slug }) => slug));

describe("seeded layouts follow the Figma section order", () => {
  it("Home", () => {
    expect(types(homeLayout(ctx()))).toEqual([
      "heroCarousel",
      "mediaText",
      "entityMap",
      "productsSolutionsTabs",
      "certifications",
      "imageCarousel",
      "groupShowcase",
      "postShowcase",
      "mediaText",
      "postShowcase",
    ]);
  });

  it("Our Products and Our Solutions", () => {
    expect(types(productsLayout(ctx()))).toEqual([
      "pageHero",
      "productShowcase",
      "productShowcase",
      "certifications",
      "solutionShowcase",
    ]);
    expect(types(solutionsLayout(ctx()))).toEqual([
      "pageHero",
      "featureGrid",
      "solutionShowcase",
      "productShowcase",
    ]);
  });

  it("the company pages", () => {
    const c = ctx("duniakimia");
    expect(types(overviewLayout(c))).toEqual([
      "pageHero",
      "mediaText",
      "featureGrid",
      "visionMission",
      "timeline",
      "certifications",
      "groupShowcase",
    ]);
    expect(types(journeyLayout(c))).toEqual(["pageHero", "timeline"]);
    expect(types(awardsLayout(c))).toEqual([
      "pageHero",
      "certifications",
      "certificateGallery",
      "awards",
    ]);
    expect(types(managementLayout(c))).toEqual([
      "pageHero",
      "featureGrid",
      "featureGrid",
      "featureGrid",
      "featureGrid",
    ]);
    expect(types(sustainabilityLayout(c))).toEqual([
      "pageHero",
      "mediaText",
      "postShowcase",
      "postShowcase",
      "hotspotIllustration",
      "mediaText",
    ]);
    expect(types(investorLayout(c))).toEqual(["pageHero", "irDocuments"]);
    expect(types(investorTableLayout(c, "dividend"))).toEqual([
      "pageHero",
      "dataTable",
    ]);
    expect(types(investorReportsLayout(c))).toEqual([
      "pageHero",
      "irDocuments",
    ]);
    expect(investorReportsLayout(c)[1]).toMatchObject({
      layout: "grid",
      documentTypes: [
        "annual-report",
        "quarterly-report",
        "audited-financial",
        "news",
        "sustainability-report",
      ],
    });
    expect(investorLayout(c)[1]).toMatchObject({
      layout: "list",
      documentTypes: ["public-disclosure"],
    });
    expect(types(investorContactLayout(c))).toEqual(["pageHero", "irContact"]);
    expect(types(careerLayout(c))).toEqual([
      "pageHero",
      "featureGrid",
      "jobListing",
    ]);
    expect(types(contactLayout(c))).toEqual([
      "pageHero",
      "contactInquiry",
      "locationMap",
      "entityContacts",
    ]);
  });

  it("Publication is the publication hero and the all-posts listing", () => {
    const layout = publicationLayout(ctx("indoacid"));
    expect(types(layout)).toEqual(["publicationHero", "postListing"]);
    expect(layout[1]).toMatchObject({ source: "all" });
    expect(layout[0]).toMatchObject({ categories: [10, 11, 12] });
  });

  it("the Cookie Policy seed copy names Google Maps", () => {
    const body = JSON.stringify(legalLayout(ctx("indoacid"), "cookie")[1]);
    expect(body).toContain("Google Maps");
  });

  it("seeds a Google Maps embed address for every company", () => {
    for (const embed of Object.values(SEED_MAPS_EMBEDS)) {
      expect(isMapsEmbed(embed, {} as never)).toBe(true);
    }
  });

  it("the legal pages share the Terms structure", () => {
    for (const kind of ["terms", "privacy", "cookie"] as const) {
      const layout = legalLayout(ctx("likutelaga"), kind);
      expect(types(layout)).toEqual(["articleHeader", "richText"]);
      expect(layout[1]).toMatchObject({
        showTableOfContents: true,
        tocTitle: "On This Page",
      });
    }
  });

  it("every layout block is a registered page block and fits the cap", () => {
    const c = ctx("duniakimia");
    const layouts = [
      homeLayout(c),
      productsLayout(c),
      solutionsLayout(c),
      overviewLayout(c),
      journeyLayout(c),
      awardsLayout(c),
      managementLayout(c),
      sustainabilityLayout(c),
      investorLayout(c),
      ...Object.keys(INVESTOR_TABLES).map((tab) =>
        investorTableLayout(c, tab as keyof typeof INVESTOR_TABLES),
      ),
      investorContactLayout(c),
      careerLayout(c),
      contactLayout(c),
      publicationLayout(c),
      legalLayout(c, "terms"),
    ];
    for (const layout of layouts) {
      expect(layout.length).toBeLessThanOrEqual(MAX_LAYOUT_BLOCKS);
      for (const { blockType } of layout) {
        expect(registered.has(blockType)).toBe(true);
      }
    }
  });
});

describe("investor table seed", () => {
  it("gives the five tabs tables that fit the block's limits", () => {
    expect(Object.keys(INVESTOR_TABLES)).toEqual([
      "financial-highlights",
      "dividend",
      "bonds",
      "stocks",
      "shareholders",
    ]);
    const tables = Object.values(INVESTOR_TABLES).flatMap(
      (tab) => tab.tables as DataTableBlock["tables"],
    );
    expect(Math.max(...tables.map((table) => table.columns.length))).toBe(
      MAX_DATA_TABLE_COLUMNS,
    );
    for (const table of tables) {
      for (const row of table.rows) {
        expect(row.cells).toHaveLength(table.columns.length - 1);
      }
      expect(table.rows.length).toBeLessThanOrEqual(MAX_DATA_TABLE_ROWS);
    }
  });
});

describe("investor contact seed", () => {
  it.each(["duniakimia", "indoacid", "likutelaga"] as const)(
    "has a phone and a valid email for %s",
    (tenant) => {
      const block = investorContactLayout(ctx(tenant)).find(
        ({ blockType }) => blockType === "irContact",
      ) as { phone?: string; email?: string };
      expect(block.phone?.length).toBeGreaterThan(0);
      expect(block.email).toMatch(/^[^@\s]+@[^@\s]+$/);
    },
  );
});

describe("company facts stay with the company they describe", () => {
  const facts = [
    "1978",
    "50+",
    "350+",
    "24+",
    "sulfuric",
    "Sulfat",
    "Freeport",
  ];
  const text = (tenant: TenantSlug) =>
    JSON.stringify([
      overviewLayout(ctx(tenant)),
      journeyLayout(ctx(tenant)),
      awardsLayout(ctx(tenant)),
    ]);

  it("keeps Dunia Kimia Utama's facts on its own pages", () => {
    for (const fact of ["1978", "50+", "Freeport", "Sulfat"]) {
      expect(text("duniakimia")).toContain(fact);
    }
  });

  it.each(["indoacid", "likutelaga"] as const)(
    "gives %s neutral wording with no founding year, products or numbers",
    (tenant) => {
      for (const fact of facts) expect(text(tenant)).not.toContain(fact);
      expect(text(tenant)).toContain(TENANT_NAMES[tenant]);
      expect(types(overviewLayout(ctx(tenant)))).toEqual(
        types(overviewLayout(ctx("duniakimia"))),
      );
      expect(types(awardsLayout(ctx(tenant)))).toEqual(
        types(awardsLayout(ctx("duniakimia"))),
      );
    },
  );

  it("keeps facts off the pages every company shares", () => {
    const shared = JSON.stringify([
      homeLayout(ctx()),
      productsLayout(ctx()),
      solutionsLayout(ctx()),
    ]);
    for (const fact of ["50+", "350+", "99%", "1978"]) {
      expect(shared).not.toContain(fact);
    }
    expect(shared).not.toContain("lautanluas.co.id");
  });
});

describe("seeded templates follow FR-PM-47", () => {
  it("product, solution, job, post and category", () => {
    const c = ctx("indoacid");
    expect(types(productTemplate(c))).toEqual([
      "recordHero",
      "productOverview",
      "productSpecifications",
      "productApplications",
      "entityMap",
      "testimonials",
    ]);
    expect(types(solutionTemplate(c))).toEqual([
      "recordHero",
      "solutionImpact",
      "solutionApplications",
      "entityMap",
      "testimonials",
    ]);
    expect(types(jobTemplate())).toEqual([
      "recordHero",
      "jobDetail",
      "jobShowcase",
    ]);
    expect(types(postTemplate())).toEqual(["recordHero", "postArticle"]);
    const category = categoryTemplate(c);
    expect(types(category)).toEqual(["publicationHero", "postListing"]);
    expect(category[1]).toMatchObject({ source: "currentCategory" });
  });
});

describe("seeded text rules", () => {
  it("keeps the {title} token to templates", () => {
    const c = ctx("duniakimia");
    const pages = [
      homeLayout(c),
      productsLayout(c),
      solutionsLayout(c),
      overviewLayout(c),
      sustainabilityLayout(c),
      publicationLayout(c),
      legalLayout(c, "terms"),
    ];
    for (const layout of pages) {
      expect(tokenProblem(layout, false)).toBeUndefined();
    }
    const templates = [productTemplate(c), solutionTemplate(c), jobTemplate()];
    for (const layout of templates) {
      expect(tokenProblem(layout, true)).toBeUndefined();
    }
    expect(JSON.stringify(productTemplate(c))).toContain("{title}");
  });

  it("writes headings the heading editor accepts", () => {
    const hero = homeLayout(ctx())[0] as unknown as {
      slides: { title: { root: Parameters<typeof isPlainOrItalic>[0] } }[];
    };
    expect(isPlainOrItalic(hero.slides[0]!.title.root)).toBe(true);
  });

  it("gives every consent form its consent text", () => {
    const contact = contactLayout(ctx("duniakimia"))[1] as unknown as {
      form: { consentText: unknown };
    };
    const job = jobTemplate()[1] as unknown as {
      form: { consentText: unknown };
    };
    expect(isConsentEmpty(contact.form.consentText)).toBe(false);
    expect(isConsentEmpty(job.form.consentText)).toBe(false);
  });

  it("states the company's own name and contacts in its Terms", () => {
    const body = (tenant: TenantSlug) =>
      JSON.stringify(legalLayout(ctx(tenant), "terms"));
    expect(body("duniakimia")).toContain("PT Dunia Kimia Utama");
    expect(body("duniakimia")).toContain("product-area.dku@dilmgroup.com");
    expect(body("indoacid")).toContain("PT Indonesian Acids Industry");
    expect(body("indoacid")).toContain("product-area.iai@dilmgroup.com");
    expect(body("likutelaga")).not.toContain("Dunia Kimia");
  });

  it("links the cookie banner to the given Cookie Policy page", () => {
    const { cookieBanner, notFound } = siteMessages(77);
    expect(linkedPageIds(cookieBanner.body)).toEqual(["77"]);
    expect(notFound.code).toBe("404");
    expect(notFound.buttons).toHaveLength(2);
  });

  it("seeds the three categories", () => {
    expect(CATEGORY_SEED.map(({ name }) => name)).toEqual([
      "Company News",
      "Events & Activities",
      "Sustainability",
    ]);
    expect(TENANT_SLUGS).toHaveLength(3);
  });
});

describe("seeded Company map cards", () => {
  const maps = [
    ...homeLayout(ctx()),
    ...productTemplate(ctx()),
    ...solutionTemplate(ctx()),
  ].filter((block) => block.blockType === "entityMap");

  it("seeds at least one Company map with the four design cards", () => {
    expect(maps.length).toBeGreaterThan(0);
    for (const map of maps) {
      expect(map.cards?.map((card) => card.position)).toEqual([
        "left",
        "bottom",
        "right",
        "bottom",
      ]);
    }
  });

  it("keeps every card inside the schema", () => {
    for (const map of maps) {
      for (const card of map.cards ?? []) {
        expect(card.buttons?.length ?? 0).toBeLessThanOrEqual(2);
        expect(MAP_CARD_POSITIONS).toContain(card.position);
        for (const code of card.areas ?? []) {
          expect(PROVINCE_CODES).toContain(code);
        }
        expect(new Set(card.areas).size).toBe(card.areas?.length ?? 0);
      }
    }
  });

  it("leaves the Other card with no areas", () => {
    for (const map of maps) {
      expect(map.cards?.at(-1)?.areas).toEqual([]);
    }
  });
});
