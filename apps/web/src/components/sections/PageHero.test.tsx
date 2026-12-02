import type { PageHeroBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PageHero } from "./PageHero";

const title = (text: string, format = 0) => ({
  root: {
    type: "root",
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: [
      {
        type: "paragraph",
        version: 1,
        children: [{ type: "text", version: 1, text, format }],
      },
    ],
  },
});

const block = (heading: Partial<PageHeroBlock["heading"]> = {}) =>
  ({
    blockType: "pageHero",
    backgroundImage: {
      id: 1,
      alt: "Banner alt",
      filename: "banner.jpg",
      width: 1920,
      height: 438,
    },
    heading: {
      eyebrow: "Career",
      title: title("Build What's Next"),
      description: "Join us",
      align: "center",
      ...heading,
    },
  }) as unknown as PageHeroBlock;

describe("PageHero", () => {
  afterEach(cleanup);

  it("renders the title as the page heading and the image with its alt", () => {
    render(<PageHero block={block()} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Build What's Next" }),
    ).toBeTruthy();
    expect(screen.getByAltText("Banner alt")).toBeTruthy();
    expect(screen.getByText("Career")).toBeTruthy();
    expect(screen.getByText("Join us")).toBeTruthy();
  });

  it("renders nothing for empty optional fields", () => {
    const { container } = render(
      <PageHero
        block={block({ eyebrow: null, title: null, description: null })}
      />,
    );
    expect(container.querySelector("h1, p")).toBeNull();
  });

  it("keeps italic runs in the title", () => {
    const { container } = render(
      <PageHero block={block({ title: title("With Us", 2) })} />,
    );
    expect(container.querySelector("h1 em")?.textContent).toBe("With Us");
  });

  it("is 436 px tall on desktop", () => {
    const { container } = render(<PageHero block={block()} />);
    expect(container.querySelector("section")?.className).toContain(
      "layout:h-[27.25rem]",
    );
  });

  it("aligns left and splits on request", () => {
    const left = render(<PageHero block={block({ align: "left" })} />);
    expect(
      left.container.querySelector("h1")?.parentElement?.className,
    ).toContain("items-start");
    cleanup();
    const split = render(<PageHero block={block({ align: "split" })} />);
    expect(split.container.querySelector("[data-reveal]")?.className).toContain(
      "layout:flex-row",
    );
  });
});
