import type { SiteRoute } from "@dilm/shared-types";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { routes } from "@/content/fixtures/duniakimia.en";

import { RecordHeroSection } from "./RecordHeroSection";
import type { Block, RenderContext } from "./types";

type JobRoute = Extract<SiteRoute, { kind: "job" }>;

const route = routes.find((candidate) => candidate.kind === "job") as
  JobRoute | undefined;

const FACTS = [
  { label: "Department", value: "Engineering" },
  { label: "Experience", value: "Mid-level" },
  { label: "Job Type", value: "Full-time" },
  { label: "Location", value: "Jakarta, Indonesia" },
  { label: "Posted Date", value: "24 September 2026" },
];

describe("job detail route fixture", () => {
  afterEach(cleanup);

  it("starts with a Record hero that shows all five facts", () => {
    expect(route).toBeDefined();
    const hero = route?.layout[0] as Block;
    expect(hero.blockType).toBe("recordHero");
    const context = {
      locale: "en",
      recordType: "job",
      record: route?.doc,
      breadcrumbs: route?.context.breadcrumbs,
    } as unknown as RenderContext;
    const { container } = render(
      <RecordHeroSection
        block={hero as Extract<Block, { blockType: "recordHero" }>}
        context={context}
      />,
    );
    const text = container.querySelector("dl")?.textContent ?? "";
    for (const fact of FACTS) {
      expect(text, fact.label).toContain(fact.label);
      expect(text, fact.label).toContain(fact.value);
    }
  });
});
