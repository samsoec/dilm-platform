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

  it("keeps cards on a light section tinted and drops empty parts", () => {
    const { container } = render(
      <FeatureGrid
        block={block({
          cardStyle: "card",
          markerStyle: "icon",
          items: [{ title: "Only a title" }],
          quote: { root: { children: [{ children: [] }] } } as never,
        })}
      />,
    );
    const card = container.querySelector("li > div");
    expect(card?.className).toContain("bg-surface-subtle");
    expect(card?.children).toHaveLength(1);
    expect(container.querySelector("li p")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("blockquote")).toBeNull();
    expect(container.querySelector(".border-t")).toBeNull();
  });

  it("shows the letter, quote and buttons over a background image", () => {
    const { container } = render(
      <FeatureGrid
        actions={[
          <a key="a" href="/x">
            Go
          </a>,
        ]}
        block={block({
          markerStyle: "letter",
          quote: {
            root: { children: [{ children: [{ text: "Say" }] }] },
          } as never,
          appearance: {
            background: "image",
            backgroundImage: {
              id: 1,
              alt: "Plant",
              filename: "p.jpg",
            } as never,
          },
        })}
      />,
    );
    expect(screen.getByText("X")).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Plant");
    expect(container.querySelector("blockquote")?.textContent).toBe("Say");
    expect(screen.getByRole("link").textContent).toBe("Go");
  });
});
