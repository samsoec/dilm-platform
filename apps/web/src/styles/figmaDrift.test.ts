import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import figmaExport from "../../design-tokens/figma-variables.json";
import {
  type Drift,
  type FigmaExport,
  type FigmaValue,
  findDrift,
} from "./figmaDrift";

const css = readFileSync(
  path.resolve(import.meta.dirname, "theme.css"),
  "utf8",
);
const figma = figmaExport as unknown as FigmaExport;

const desktopParagraphSpacing = (
  body: number,
  figmaValue: string,
  code: string,
): Drift => ({
  token: `--typography-body-body-${body}-paragraph-spacing`,
  where: "Desktop",
  figma: figmaValue,
  code,
});

// TODO(design): drop each entry once the Figma Platform paragraph-spacing binding and theme.css agree.
const knownDifferences: Drift[] = [
  desktopParagraphSpacing(1, "18px", "16px"),
  desktopParagraphSpacing(2, "16px", "14px"),
  desktopParagraphSpacing(3, "14px", "12px"),
  {
    token: "--typography-body-body-3-bold-paragraph-spacing",
    where: ":root",
    code: "14px",
  },
];

function changedCss(from: string, to: string) {
  expect(css).toContain(from);
  return findDrift(css.replace(from, to), figma);
}

function changedFigma(
  collection: string,
  variable: string,
  mode: string,
  value: FigmaValue,
) {
  const copy = structuredClone(figma);
  copy.collections
    .find(({ name }) => name === collection)!
    .variables.find(({ name }) => name === variable)!.values[mode] = value;
  return findDrift(css, copy);
}

const added = (drift: Drift[]) =>
  drift.filter(
    (entry) =>
      !knownDifferences.some(
        (known) => JSON.stringify(known) === JSON.stringify(entry),
      ),
  );

describe("theme.css against the Figma variables", () => {
  it("differs from Figma only where listed", () => {
    expect(findDrift(css, figma)).toEqual(
      expect.arrayContaining(knownDifferences),
    );
    expect(added(findDrift(css, figma))).toEqual([]);
  });

  it("exports all four collections with both Platform modes", () => {
    expect(figma.collections.map(({ name }) => name)).toEqual([
      "Primitive",
      "Brand",
      "Theme",
      "Platform",
    ]);
    expect(figma.collections.at(-1)!.modes).toEqual(["Desktop", "Mobile"]);
  });

  it.each([
    ["colour", "--color-cloud-50: #fafafc;", "--color-cloud-50: #fafafd;"],
    ["alias", "--color-text-subtle: var(--color-neutral-600);", ""],
    ["opacity", "var(--color-cloud-1000) 80%", "var(--color-cloud-1000) 70%"],
    ["spacing", "--spacing-small: 0.125rem;", "--spacing-small: 3px;"],
    ["shadow", "0 4px 16px 0", "0 4px 18px 0"],
    ["font", "--font-heading:\n    var(--font-plus", "--font-heading: var(--x"],
    ["desktop override", "--typography-heading-heading-1-size: 3.5rem;", ""],
    ["extra token", "--radius-none: 0;", "--radius-none: 0; --radius-x: 1px;"],
    [
      "repeated token",
      "--radius-none: 0;",
      "--radius-none: 1px; --radius-none: 0;",
    ],
    [
      "tenant override",
      '[data-tenant="indoacid"] {',
      '[data-tenant="indoacid"] { --color-text-brand: red;',
    ],
  ])("reports a hand edit: %s", (_, from, to) => {
    expect(added(changedCss(from, to))).not.toEqual([]);
  });

  it("accepts the same length written in another unit", () => {
    expect(
      added(changedCss("--spacing-small: 0.125rem;", "--spacing-small: 2px;")),
    ).toEqual([]);
  });

  it.each([
    ["Primitive", "color/cloud/50", "Mode 1", "#000000"],
    ["Primitive", "size/positive/2", "Mode 1", 3],
    ["Brand", "typography/size/heading-1", "Value", 60],
    ["Platform", "spacing/positive/small", "Desktop", 5],
    ["Platform", "effect/drop-shadow/level-1/blur", "Mobile", 20],
  ])("reports a Figma change: %s %s", (collection, variable, mode, value) => {
    expect(added(changedFigma(collection, variable, mode, value))).not.toEqual(
      [],
    );
  });

  it.each([
    ["Desktop", "Inter"],
    ["Mobile", { alias: "Brand/typography/family/body" }],
  ])("reports a Figma change: Platform family in %s", (mode, value) => {
    expect(
      added(changedFigma("Platform", "typography/family/heading", mode, value)),
    ).toMatchObject([
      { token: "Platform/typography/family/heading", where: mode },
    ]);
  });

  it.each([
    ["Primitive", ["Mode 1", "Mode 2"]],
    ["Brand", ["Dark", "Value"]],
    ["Theme", ["Value", "Dark"]],
    ["Platform", ["Mobile", "Desktop"]],
    ["Platform", ["Desktop", "Mobile", "Tablet"]],
  ])("reports a Figma change: %s modes %s", (collection, modes) => {
    const copy = structuredClone(figma);
    copy.collections.find(({ name }) => name === collection)!.modes = modes;
    expect(added(findDrift(css, copy))).toContainEqual(
      expect.objectContaining({ token: collection, where: "modes" }),
    );
  });

  it("reports a Figma change: a new drop shadow part", () => {
    const copy = structuredClone(figma);
    copy.collections[3]!.variables.push({
      name: "effect/drop-shadow/level-1/spread",
      type: "FLOAT",
      values: { Desktop: 4, Mobile: 4 },
    });
    expect(added(findDrift(css, copy))).toEqual([
      {
        token: "Platform/effect/drop-shadow/level-1/spread",
        where: "no CSS mapping",
      },
    ]);
  });

  it("fails a known difference once either side moves", () => {
    const drift = changedFigma(
      "Brand",
      "typography/paragraph-spacing/paragraph-1",
      "Value",
      20,
    );
    expect(added(drift)).toEqual([desktopParagraphSpacing(1, "20px", "16px")]);
  });

  it("reports a variable added in Figma", () => {
    const copy = structuredClone(figma);
    copy.collections[2]!.variables.push({
      name: "surface/new",
      type: "COLOR",
      values: { Value: "#000000" },
    });
    expect(added(findDrift(css, copy))).toEqual([
      {
        token: "--color-surface-new",
        where: "@theme static",
        figma: "#000000",
      },
    ]);
  });
});
