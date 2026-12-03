import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { JobShowcaseSection } from "./JobShowcaseSection";
import type { Block, RenderContext } from "./types";

type Showcase = Extract<Block, { blockType: "jobShowcase" }>;

const job = (id: number) => ({
  id,
  path: `/career/role-${id}`,
  title: `Role ${id}`,
  summary: "Summary",
  department: "Engineering",
  jobType: "full-time",
  location: "Jakarta",
});

const block = (link: object): Showcase =>
  ({
    blockType: "jobShowcase",
    heading: { eyebrow: "More", align: "center" },
    source: "latest",
    items: [job(1), job(2), 3],
    buttons: [{ style: "light", link: { label: "All", ...link } }],
    appearance: { background: "default" },
  }) as unknown as Showcase;

const context = {
  tenant: "duniakimia",
  locale: "en",
  kind: "job",
  path: "/career/role-1",
  record: { id: 1 },
  recordType: "job",
  links: {},
} as unknown as RenderContext;

afterEach(cleanup);

describe("JobShowcaseSection", () => {
  it("leaves the current job out and skips unresolved items", () => {
    render(
      <JobShowcaseSection
        block={block({ type: "internal", internalPath: "/career" })}
        context={context}
      />,
    );
    expect(screen.queryByText("Role 1")).toBeNull();
    expect(screen.getByText("Role 2")).toBeTruthy();
    expect(screen.getByRole("link", { name: "All" }).getAttribute("href")).toBe(
      "/en/career",
    );
  });

  it("drops a button whose link is unsafe", () => {
    render(
      <JobShowcaseSection
        block={block({ type: "internal", internalPath: "//evil.example" })}
        context={context}
      />,
    );
    expect(screen.queryByRole("link", { name: "All" })).toBeNull();
  });
});
