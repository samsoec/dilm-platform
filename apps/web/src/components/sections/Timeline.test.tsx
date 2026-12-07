import type { TimelineBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Timeline, timelinePoints } from "./Timeline";

afterEach(cleanup);

const block: TimelineBlock = {
  blockType: "timeline",
  variant: "detailed",
  banner: { title: "Next", periodLabel: "2026 - Beyond" },
  entries: [
    {
      year: "2025",
      title: "Foundation",
      events: [{ dateLabel: "30 June 2025", description: "Shareholder" }],
    },
    { year: "2024" },
  ],
};

describe("Timeline", () => {
  it("lists a year's dated events above the year itself", () => {
    expect(timelinePoints(block.entries).map((point) => point.kind)).toEqual([
      "event",
      "year",
      "year",
    ]);
    render(<Timeline block={block} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      "30 June 2025Shareholder",
      "2025Foundation",
      "2024",
    ]);
    expect(rows.every((row) => row.hasAttribute("data-reveal"))).toBe(true);
  });

  it("renders nothing for empty optional fields", () => {
    const { container } = render(
      <Timeline
        block={{ ...block, banner: { title: "" }, entries: [{ year: "2024" }] }}
      />,
    );
    expect(container.querySelectorAll("h2, h3, svg")).toHaveLength(0);
    expect(container.querySelectorAll("p")).toHaveLength(1);
  });
});
