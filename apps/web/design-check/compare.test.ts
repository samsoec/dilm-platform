import { describe, expect, it } from "vitest";

import { compareView, tokenVariable } from "./compare";
import type { View } from "./targets";
import type { ElementSnapshot, Resolved, TextSpec } from "./types";

const spec: TextSpec[] = [
  [
    "Action/Action 1",
    "Plus Jakarta Sans",
    "SemiBold",
    16,
    "25.6px",
    "0px",
    "ORIGINAL",
  ],
];

const resolved: Resolved = {
  colors: {
    "--color-surface-action": [1, 2, 3, 1],
    "--color-text-invert": [255, 255, 255, 1],
  },
  shadows: {},
};

const view: View = {
  width: 1920,
  node: "1:1",
  box: [0, 0, 100, 48],
  baseline: null,
  rows: [
    {
      name: "root",
      type: "C",
      box: [0, 0, 100, 48],
      fill: "surface/action",
      radius: 8,
    },
    { name: "wrap", type: "F", box: [16, 11, 54, 26] },
    {
      name: "label",
      type: "T",
      box: [16, 11, 54, 26],
      fill: "text/invert",
      text: 0,
    },
  ],
};

function element(over: Partial<ElementSnapshot>): ElementSnapshot {
  return {
    box: [0, 0, 100, 48],
    tag: "div",
    figma: null,
    svg: false,
    background: [0, 0, 0, 0],
    backgroundImage: "none",
    color: [0, 0, 0, 1],
    svgFill: null,
    lines: [],
    radius: 0,
    shadow: "none",
    opacity: 1,
    text: null,
    ...over,
  };
}

const root = element({ background: [1, 2, 3, 1], radius: 8 });
const label = element({
  box: [16.5, 11, 54, 25.6],
  tag: "span",
  text: {
    color: [255, 255, 255, 1],
    family: '"Plus Jakarta Sans", sans-serif',
    weight: 600,
    size: 16,
    lineHeight: 25.6,
    letterSpacing: 0,
    transform: "none",
    opacity: 1,
  },
});

const failed = (elements: ElementSnapshot[]) =>
  compareView("t", view, elements, spec, resolved)
    .filter((check) => check.status === "fail")
    .map((check) => `${check.check} ${check.row}`);

describe("compareView", () => {
  it("passes boxes within 1px, tokens and text styles", () => {
    expect(failed([root, label])).toEqual([]);
  });

  it("fails a box that is more than 1px off", () => {
    expect(failed([root, { ...label, box: [18, 11, 54, 26] }])).toContain(
      'box 2 T "label"',
    );
  });

  it("fails a colour that is not the token", () => {
    expect(failed([{ ...root, background: [1, 2, 4, 1] }, label])).toEqual([
      'fill 0 C "root"',
    ]);
  });

  it("fails a wrong weight and a wrong radius", () => {
    expect(
      failed([
        { ...root, radius: 4 },
        { ...label, text: { ...label.text!, weight: 400 } },
      ]),
    ).toEqual(['radius 0 C "root"', 'text 2 T "label"']);
  });

  it("does not look for a layer that is invisible in Figma", () => {
    const hidden: View = {
      ...view,
      rows: view.rows.map((row) =>
        row.name === "wrap" ? { ...row, opacity: 0 } : row,
      ),
    };
    const checks = compareView("t", hidden, [root], spec, resolved);
    expect(checks.filter((check) => check.status === "fail")).toEqual([]);
    expect(
      checks
        .filter((check) => check.status === "not-checkable")
        .map((check) => check.row),
    ).toEqual(['1 F "wrap"', '2 T "label"']);
  });

  it("names tokens as theme variables", () => {
    expect(tokenVariable("border/action|1")).toBe("--color-border-action");
  });
});
