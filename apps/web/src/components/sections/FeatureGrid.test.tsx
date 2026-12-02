import type { FeatureGridBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FeatureGrid, itemMarker } from "./FeatureGrid";

const block = (patch: Partial<FeatureGridBlock> = {}) =>
  ({
    blockType: "featureGrid",
    heading: { eyebrow: "Life", description: "Intro", align: "split" },
    items: [
      { id: "a", title: "First", description: "One", marker: "X" },
      { id: "b", title: "Second" },
    ],
    markerStyle: "number",
    cardStyle: "plain",
    columns: "3",
    appearance: { background: "default", anchorId: "life" },
    ...patch,
  }) as FeatureGridBlock;

afterEach(cleanup);

describe("FeatureGrid", () => {
  it("computes numbers from the order and ignores the stored marker", () => {
    const item = { title: "t", marker: "X" } as FeatureGridBlock["items"][0];
    expect(itemMarker("number", item, 0)).toBe("01");
    expect(itemMarker("number", item, 11)).toBe("12");
    expect(itemMarker("letter", item, 0)).toBe("X");
    expect(itemMarker("none", item, 0)).toBe("");
  });

  it("renders items with numbers and skips empty optional parts", () => {
    const { container } = render(<FeatureGrid block={block()} />);
    expect(screen.getByText("01")).toBeTruthy();
    expect(screen.getByText("02")).toBeTruthy();
    expect(screen.getByText("One")).toBeTruthy();
    expect(container.querySelectorAll("li p").length).toBe(3);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("section")?.id).toBe("life");
  });

  it("frames the bottom photo square on mobile and wide on desktop", () => {
    const { container } = render(
      <FeatureGrid
        block={block({
          bottomImage: {
            id: 1,
            alt: "Team",
            filename: "t.jpg",
            width: 1200,
            height: 480,
          } as unknown as FeatureGridBlock["bottomImage"],
        })}
      />,
    );
    const img = container.querySelector("img");
    expect(img?.className).toContain("aspect-square!");
    expect(img?.className).toContain("layout:aspect-[5/2]!");
  });
});
