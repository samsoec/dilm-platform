// @vitest-environment jsdom
import type { PageHeroBlock } from "@dilm/shared-types";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PageHeroSection } from "./PageHeroSection";
import type { RenderContext } from "./types";

const block: PageHeroBlock = {
  blockType: "pageHero",
  backgroundImage: 1,
  heading: { align: "center" },
};

function heroClasses(path: string) {
  const { container } = render(
    <PageHeroSection block={block} context={{ path } as RenderContext} />,
  );
  return container.querySelector("section")?.className.split(" ");
}

afterEach(cleanup);

describe("PageHeroSection", () => {
  it.each([
    "/about-us/management-system",
    "/about-us/our-journey",
    "/contact-us",
  ])("gives %s the roomier mobile bottom padding", (path) => {
    expect(heroClasses(path)).toContain("pb-7xlarge");
  });

  it.each(["/career", "/investor-relations/reports"])(
    "keeps the usual mobile bottom padding on %s",
    (path) => {
      expect(heroClasses(path)).toContain("pb-6xlarge");
    },
  );
});
