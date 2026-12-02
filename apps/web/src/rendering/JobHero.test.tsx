import type { RecordHeroBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { RecordHeroSection } from "./RecordHeroSection";
import type { RenderContext } from "./types";

const job = {
  title: "Process Engineer",
  summary: "Support our operations.",
  department: "Engineering",
  experienceLevel: "mid",
  jobType: "full-time",
  location: "Jakarta, Indonesia",
  postedDate: "2026-09-24T00:00:00.000Z",
};

const context = {
  locale: "en",
  recordType: "job",
  record: job,
  breadcrumbs: [
    { label: "Career", href: "/career" },
    { label: "Process Engineer" },
  ],
} as unknown as RenderContext;

const block = {
  blockType: "recordHero",
  currentLabel: "Detail Career",
  metaLabels: { department: "Department", postedDate: "Posted Date" },
} as unknown as RecordHeroBlock;

describe("job record hero", () => {
  afterEach(cleanup);

  it("builds breadcrumb and facts from the route and the job", () => {
    render(<RecordHeroSection block={block} context={context} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Process Engineer",
    );
    expect(screen.getByText("Career").closest("a")?.getAttribute("href")).toBe(
      "/en/career",
    );
    expect(screen.getByText("Detail Career")).toBeTruthy();
    expect(screen.getByText("Mid-level")).toBeTruthy();
    expect(screen.getByText("Full-time")).toBeTruthy();
    expect(screen.getByText("24 September 2026")).toBeTruthy();
    expect(screen.getByText("Department")).toBeTruthy();
  });

  it("drops facts the job does not have", () => {
    const bare = {
      ...context,
      record: { title: "Operator" },
    } as unknown as RenderContext;
    const { container } = render(
      <RecordHeroSection block={block} context={bare} />,
    );
    expect(container.querySelector("dl")).toBeNull();
    expect(container.querySelector("hr")).toBeNull();
  });
});
