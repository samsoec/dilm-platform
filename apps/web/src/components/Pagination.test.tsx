import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Pagination } from "./Pagination";

afterEach(cleanup);

describe("Pagination roomy", () => {
  it("renders a four-slot mobile list and the five-slot desktop list", () => {
    const { container } = render(
      <Pagination
        locale="en"
        current={1}
        total={10}
        hrefForPage={(page) => `/p?page=${page}`}
        roomy
      />,
    );
    const lists = container.querySelectorAll("ol");
    expect(lists).toHaveLength(2);
    const labels = (list: Element) =>
      [...list.querySelectorAll("li")].map((item) => item.textContent);
    expect(labels(lists[0]!)).toEqual(["1", "2", "...", "10"]);
    expect(labels(lists[1]!)).toEqual(["1", "2", "3", "...", "10"]);
    for (const list of lists) {
      const current = within(list as HTMLElement).getByRole("link", {
        current: "page",
      });
      expect(current.textContent).toBe("1");
    }
  });

  it("renders one list by default", () => {
    const { container } = render(
      <Pagination
        locale="en"
        current={4}
        total={10}
        hrefForPage={(page) => `/p?page=${page}`}
      />,
    );
    expect(container.querySelectorAll("ol")).toHaveLength(1);
  });
});
