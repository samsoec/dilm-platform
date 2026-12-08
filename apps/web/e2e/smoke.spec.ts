import AxeBuilder from "@axe-core/playwright";
import type { AxeResults } from "axe-core";
import { TENANT_DOMAINS } from "@dilm/shared-types";
import { expect, test } from "@playwright/test";

const PORT = 3101;
const TENANTS = [
  { slug: "indoacid" },
  { slug: "duniakimia" },
  { slug: "likutelaga" },
] as const;
function origin(label: string): string {
  return `http://${label}.localhost:${PORT}`;
}

const LOCALES = ["en", "id"] as const;
const INVESTOR_TABS = [
  "investor-information",
  "financial-highlights",
  "dividend",
  "bonds",
  "stocks",
  "shareholders",
  "reports",
  "contact",
] as const;

test("the component gallery is absent from a production build", async ({
  request,
}) => {
  for (const path of ["/_ui", "/_ui/components/button", "/ui-gallery"]) {
    const response = await request.get(path, {
      headers: { host: `duniakimia.localhost:${PORT}` },
    });
    expect(response.status(), path).toBe(404);
  }
});

const REQUIRED_HEADERS = [
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "content-security-policy",
];

function expectNoSeriousAxe(results: AxeResults) {
  const serious = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(
    serious.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        summary: node.any[0]?.message,
      })),
    })),
  ).toEqual([]);
}

function expectSecurityHeaders(headers: Record<string, string>) {
  for (const name of REQUIRED_HEADERS) {
    expect(headers[name], name).toBeTruthy();
  }
}

for (const tenant of TENANTS) {
  for (const locale of LOCALES) {
    test(`${tenant.slug} ${locale} renders without serious axe violations`, async ({
      page,
    }) => {
      const url = `${origin(tenant.slug)}/${locale}`;
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      expectSecurityHeaders(response?.headers() ?? {});
      await expect(
        page.locator('main [data-block="heroCarousel"]'),
      ).toHaveAttribute("data-company", tenant.slug);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
      const results = await new AxeBuilder({ page })
        .exclude("[data-shell-overlay]")
        .analyze();
      expectNoSeriousAxe(results);
    });
  }

  for (const locale of LOCALES) {
    test(`${tenant.slug} ${locale} contact page renders without serious axe violations`, async ({
      page,
    }) => {
      const response = await page.goto(
        `${origin(tenant.slug)}/${locale}/contact-us`,
      );
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("main h1")).toHaveCount(1);
      // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
      const results = await new AxeBuilder({ page })
        .exclude("[data-shell-overlay]")
        .analyze();
      expectNoSeriousAxe(results);
    });
  }

  for (const locale of LOCALES) {
    test(`${tenant.slug} ${locale} terms page has one main heading`, async ({
      page,
    }) => {
      const response = await page.goto(
        `${origin(tenant.slug)}/${locale}/terms-and-conditions`,
      );
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("main h1")).toHaveCount(1);
    });

    test(`${tenant.slug} ${locale} terms page renders without serious axe violations`, async ({
      page,
    }) => {
      await page.goto(`${origin(tenant.slug)}/${locale}/terms-and-conditions`);
      // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
      const results = await new AxeBuilder({ page })
        .exclude("[data-shell-overlay]")
        .analyze();
      expectNoSeriousAxe(results);
    });
  }

  const PUBLICATION_STATES = [
    { name: "initial", search: "" },
    { name: "search results", search: "?q=DILM" },
    { name: "no results", search: "?q=zzz" },
  ] as const;
  for (const locale of LOCALES) {
    for (const state of PUBLICATION_STATES) {
      test(`${tenant.slug} ${locale} publication ${state.name} has one main heading and no serious axe violations`, async ({
        page,
      }) => {
        const response = await page.goto(
          `${origin(tenant.slug)}/${locale}/publication${state.search}`,
        );
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("main h1")).toHaveCount(1);
        // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
        const results = await new AxeBuilder({ page })
          .exclude("[data-shell-overlay]")
          .analyze();
        expectNoSeriousAxe(results);
      });
    }
  }

  test(`${tenant.slug} en publication detail has one main heading and no serious axe violations`, async ({
    page,
  }) => {
    const response = await page.goto(
      `${origin(tenant.slug)}/en/category/company-news/driving-industrial-progress-through-continuous-improvement-story`,
    );
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
    // TODO(DILM-249): the highlight ordinals are decorative (#d6dce7, 1.37:1) as drawn in Figma; drop the exclusion once the design owner decides.
    const results = await new AxeBuilder({ page })
      .exclude("[data-shell-overlay]")
      .exclude('[data-slot="highlight-ordinal"]')
      .analyze();
    expectNoSeriousAxe(results);
  });

  test(`${tenant.slug} publication pager keeps q and bad page values land on page 1`, async ({
    page,
  }) => {
    await page.goto(`${origin(tenant.slug)}/en/publication`);
    const pager = page.locator("main nav[aria-label] a[href*='page=']");
    await expect(pager.first()).toHaveAttribute("href", /page=2/);
    for (const bad of ["abc", "0", "-1", "1.5"]) {
      const response = await page.goto(
        `${origin(tenant.slug)}/en/publication?page=${bad}`,
      );
      expect(response?.status(), bad).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(
        page
          .locator("main [aria-current='page']")
          .filter({ hasText: /^1$/ })
          .first(),
      ).toBeAttached();
      await expect(
        page
          .locator("main [aria-current='page']")
          .filter({ hasText: /^[2-9]$/ }),
      ).toHaveCount(0);
    }
  });

  for (const locale of LOCALES) {
    test(`${tenant.slug} ${locale} publication no-results state links back to the listing`, async ({
      page,
      request,
    }) => {
      await page.goto(`${origin(tenant.slug)}/${locale}/publication?q=zzz`);
      const link = page
        .locator("main")
        .getByRole("link", { name: "View All Publications" });
      await expect(link).toHaveAttribute("href", `/${locale}/publication`);
      const target = await request.get(`/${locale}/publication`, {
        headers: { host: TENANT_DOMAINS[tenant.slug] },
      });
      expect(target.status()).toBe(200);
    });
  }

  const CAREER_STATES = [
    { name: "initial", search: "" },
    { name: "search hit", search: "?q=engineer" },
    { name: "search miss", search: "?q=zzz" },
  ] as const;
  for (const locale of LOCALES) {
    for (const state of CAREER_STATES) {
      test(`${tenant.slug} ${locale} career ${state.name} has one main heading and no serious axe violations`, async ({
        page,
      }) => {
        const response = await page.goto(
          `${origin(tenant.slug)}/${locale}/career${state.search}`,
        );
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("main h1")).toHaveCount(1);
        const cards = page.locator("main ul > li a[href*='/career/']");
        if (state.name === "search miss") {
          await expect(cards).toHaveCount(0);
          await expect(page.locator("main h3").first()).toBeVisible();
        } else {
          await expect(cards.first()).toBeVisible();
        }
        // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
        const results = await new AxeBuilder({ page })
          .exclude("[data-shell-overlay]")
          .analyze();
        expectNoSeriousAxe(results);
      });
    }
  }

  test(`${tenant.slug} career filters read bad values without a hydration warning`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() !== "error" && message.type() !== "warning") return;
      const url = message.location().url;
      const missingPhoto =
        message.text().startsWith("Failed to load resource") &&
        new URL(url).pathname.startsWith("/media/");
      if (!missingPhoto) problems.push(`${message.text()} ${url}`);
    });
    page.on("pageerror", (error) => problems.push(error.message));
    for (const search of [
      "?department=Nope&page=abc",
      "?page=0",
      "?page=-1",
      "?page=999",
      "?q=%20%20&department=",
      "?department=Engineering&page=1.5",
    ]) {
      const response = await page.goto(
        `${origin(tenant.slug)}/en/career${search}`,
      );
      expect(response?.status(), search).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
    }
    expect(problems).toEqual([]);
  });

  test(`${tenant.slug} en career detail has one main heading and no serious axe violations`, async ({
    page,
  }) => {
    const response = await page.goto(
      `${origin(tenant.slug)}/en/career/process-engineer`,
    );
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
    const results = await new AxeBuilder({ page })
      .exclude("[data-shell-overlay]")
      .analyze();
    expectNoSeriousAxe(results);
  });

  for (const locale of LOCALES) {
    test(`${tenant.slug} ${locale} our journey has one main heading and no serious axe violations`, async ({
      page,
    }) => {
      const response = await page.goto(
        `${origin(tenant.slug)}/${locale}/about-us/our-journey`,
      );
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator('main [data-block="timeline"]')).toBeVisible();
      const results = await new AxeBuilder({ page })
        .exclude("[data-shell-overlay]")
        .analyze();
      expectNoSeriousAxe(results);
    });
  }

  for (const locale of LOCALES) {
    for (const width of [390, 1512]) {
      test(`${tenant.slug} ${locale} investor tabs at ${width} are reachable from the menu with no serious axe violations`, async ({
        page,
      }) => {
        test.slow();
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        const base = `${origin(tenant.slug)}/${locale}/investor-relations`;
        await page.goto(base);
        await expect(page).toHaveURL(`${base}/investor-information`);
        const menu = page.locator(
          'main nav:has(a[href$="/investor-relations/contact"])',
        );
        await expect(menu.locator("a")).toHaveCount(INVESTOR_TABS.length);
        for (const slug of [...INVESTOR_TABS.slice(1), INVESTOR_TABS[0]]) {
          const href = `/${locale}/investor-relations/${slug}`;
          await menu.locator(`a[href="${href}"]`).click();
          await expect(page).toHaveURL(`${base}/${slug}`);
          await expect(menu.locator("[aria-current]")).toHaveAttribute(
            "href",
            href,
          );
          await expect(page.locator("main h1")).toHaveCount(1);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - window.innerWidth,
            ),
            slug,
          ).toBeLessThanOrEqual(0);
          const results = await new AxeBuilder({ page })
            .exclude("[data-shell-overlay]")
            .analyze();
          expectNoSeriousAxe(results);
        }
      });
    }
  }

  for (const locale of LOCALES) {
    for (const width of [390, 1512]) {
      test(`${tenant.slug} ${locale} management system at ${width} has one main heading and no serious axe violations`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        const response = await page.goto(
          `${origin(tenant.slug)}/${locale}/about-us/management-system`,
        );
        expect(response?.status()).toBe(200);
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(
          page.locator('main [data-block="featureGrid"]'),
        ).toHaveCount(4);
        const results = await new AxeBuilder({ page })
          .exclude("[data-shell-overlay]")
          .analyze();
        expectNoSeriousAxe(results);
      });
    }
  }

  test(`${tenant.slug} serves its own robots.txt that blocks non-production`, async ({
    request,
  }) => {
    const response = await request.get("/robots.txt", {
      headers: { host: TENANT_DOMAINS[tenant.slug] },
    });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("Disallow: /");
  });

  test(`${tenant.slug} bare / redirects to /en with security headers`, async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { host: TENANT_DOMAINS[tenant.slug] },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe("/en");
    expectSecurityHeaders(response.headers());
  });
}

test("an unprefixed legacy path answers 301 from the redirects", async ({
  request,
}) => {
  const host = TENANT_DOMAINS[TENANTS[0].slug];
  const moved = await request.get("/old-home", {
    headers: { host },
    maxRedirects: 0,
  });
  expect(moved.status()).toBe(301);
  expect(moved.headers().location).toBe("/en");
  expectSecurityHeaders(moved.headers());
  const unknown = await request.get("/never-existed", { headers: { host } });
  expect(unknown.status()).toBe(404);
});

test("a prefixed redirect answers with a permanent redirect", async ({
  request,
}) => {
  const response = await request.get("/en/old-home", {
    headers: { host: TENANT_DOMAINS[TENANTS[0].slug] },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(308);
  const targets = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === "location")
    .map((header) => header.value);
  expect(new Set(targets)).toEqual(new Set(["/en"]));
});

test("only requests without q or page enter the page cache", async ({
  request,
}) => {
  const headers = { host: TENANT_DOMAINS[TENANTS[0].slug] };
  const cached = await request.get("/en", { headers });
  expect(cached.headers()["cache-control"]).toContain("s-maxage");
  for (const search of ["?q=acid", "?page=2"]) {
    const response = await request.get(`/en${search}`, { headers });
    expect(response.status(), search).toBe(200);
    expect(response.headers()["cache-control"], search).toContain("no-store");
    expect(response.headers()["x-nextjs-cache"], search).toBeUndefined();
  }
});

test("unknown host returns 404 with security headers", async ({ request }) => {
  const response = await request.get("/en", {
    headers: { host: "unknown.example" },
  });
  expect(response.status()).toBe(404);
  expectSecurityHeaders(response.headers());
});

test("unknown tenant slug on a local host returns 404", async ({ request }) => {
  const response = await request.get("/en", {
    headers: { host: "nope.example" },
  });
  expect(response.status()).toBe(404);
});

test("revalidate rejects an unsigned POST with 401", async ({ request }) => {
  const response = await request.post("/api/revalidate", {
    headers: { host: TENANT_DOMAINS[TENANTS[0].slug] },
    data: {},
  });
  expect(response.status()).toBe(401);
});

test("revalidate rejects GET with 405", async ({ request }) => {
  const response = await request.get("/api/revalidate", {
    headers: { host: TENANT_DOMAINS[TENANTS[0].slug] },
  });
  expect(response.status()).toBe(405);
});

test("a path under /api/revalidate returns 404", async ({ request }) => {
  const response = await request.post("/api/revalidate/x", {
    headers: { host: TENANT_DOMAINS[TENANTS[0].slug] },
    data: {},
  });
  expect(response.status()).toBe(404);
});

for (const tenant of TENANTS) {
  for (const locale of LOCALES) {
    test(`unmatched ${tenant.slug} ${locale} path renders the company noindex 404`, async ({
      page,
    }) => {
      const response = await page.goto(
        `${origin(tenant.slug)}/${locale}/does-not-exist`,
      );
      expect(response?.status()).toBe(404);
      await expect(page.locator("h1")).toHaveText(
        "Looks Like This Page Is Missing",
      );
      await expect(
        page.getByRole("link", { name: "Back to Homepage" }),
      ).toHaveAttribute("href", `/${locale}`);
      await expect(
        page.locator("main").getByRole("link", { name: "Contact Us" }),
      ).toHaveAttribute("href", `/${locale}/contact-us`);
      await expect(page.locator("header")).toHaveCount(1);
      await expect(page.locator("footer")).toHaveCount(1);
      await expect(page.locator('[data-slot="contact-band"]')).toHaveCount(0);
      const robots = await page
        .locator('meta[name="robots"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("content")),
        );
      expect(robots.length).toBeGreaterThan(0);
      for (const content of robots) expect(content).toMatch(/noindex/);
      const sitemap = await page.request.get("/sitemap.xml", {
        headers: { host: TENANT_DOMAINS[tenant.slug] },
      });
      expect(await sitemap.text()).not.toContain("does-not-exist");
      // TODO(DILM-231): Chat Us is white on #20b038 (2.86:1) as drawn in Figma; drop the exclusion once the design owner decides.
      const results = await new AxeBuilder({ page })
        .exclude("[data-shell-overlay]")
        .analyze();
      expectNoSeriousAxe(results);
    });
  }
}
