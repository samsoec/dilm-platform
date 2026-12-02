import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Breadcrumb } from "./Breadcrumb";

const items = [
  { label: "Publications", href: "/publication" },
  { label: "Story" },
];

describe("Breadcrumb", () => {
  afterEach(cleanup);

  it("paints earlier crumbs subtle in the default tone", () => {
    render(<Breadcrumb locale="en" items={items} tone="default" />);
    const link = screen.getByRole("link", { name: "Publications" });
    expect(link.className).toContain("text-text-subtle");
    expect(link.className).not.toContain("opacity-70");
    expect(screen.getByText("Story").closest("[aria-current]")).toBeTruthy();
  });

  it("fades earlier crumbs in the invert tone", () => {
    render(<Breadcrumb locale="en" items={items} />);
    expect(
      screen.getByRole("link", { name: "Publications" }).className,
    ).toContain("opacity-70");
  });
});
