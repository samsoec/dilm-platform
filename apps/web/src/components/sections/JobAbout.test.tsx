import type { JobDetailBlock } from "@dilm/shared-types";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { JobAbout, headingLevels } from "./JobAbout";

afterEach(cleanup);

const text = (value: string, format = 0) => ({
  type: "text",
  text: value,
  format,
});
const heading = (tag: string, value: string) => ({
  type: "heading",
  tag,
  children: [text(value)],
});

const body = {
  root: {
    children: [
      heading("h2", "What You'll Do"),
      {
        type: "list",
        listType: "bullet",
        children: [
          {
            type: "listitem",
            children: [
              text("Own the "),
              text("process", 1),
              text(" and "),
              text("plan", 2),
              {
                type: "link",
                fields: { url: "/career" },
                children: [text(" more")],
              },
            ],
          },
        ],
      },
      heading("h3", "Nice to have"),
      { type: "paragraph", children: [text("Curiosity.")] },
    ],
  },
};

const title = {
  root: { children: [] },
} as unknown as JobDetailBlock["heading"]["title"];

const render_ = (withTitle: boolean) =>
  render(
    <JobAbout
      heading={{ align: "left", title: withTitle ? title : null }}
      body={body}
      apply={{}}
      form={null}
    />,
  );

describe("JobAbout", () => {
  it("keeps the source heading levels under a block title", () => {
    const { container } = render_(true);
    expect(container.querySelectorAll("h2")[1]?.textContent).toBe(
      "What You'll Do",
    );
    expect(container.querySelector("h3")?.textContent).toBe("Nice to have");
  });

  it("starts at h2 when the block has no title", () => {
    const { container } = render(
      <JobAbout
        heading={{ align: "left" }}
        body={{ root: { children: [heading("h3", "A"), heading("h4", "B")] } }}
        apply={{}}
        form={null}
      />,
    );
    expect(
      [...container.querySelectorAll("h2,h3,h4")].map((h) => h.tagName),
    ).toEqual(["H2", "H3"]);
  });

  it("keeps bold, italic and links in list items", () => {
    const { container } = render_(true);
    const item = container.querySelector("li")!;
    expect(item.querySelector("strong")?.textContent).toBe("process");
    expect(item.querySelector("em")?.textContent).toBe("plan");
    expect(item.querySelector("a")?.getAttribute("href")).toBe("/career");
  });

  it("levels a list of headings", () => {
    const nodes = [heading("h4", "x"), heading("h4", "y")];
    expect(headingLevels(nodes, false)).toEqual(["h2", "h2"]);
    expect(headingLevels(nodes, true)).toEqual(["h4", "h4"]);
  });
});
