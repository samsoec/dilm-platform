import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const css = readFileSync(
  path.resolve(import.meta.dirname, "theme.css"),
  "utf8",
);

const textStyles = [
  ...[1, 2, 3, 4, 5, 6].map((n) => `heading-${n}`),
  ...[1, 2, 3].flatMap((n) => [`body-${n}`, `body-${n}-bold`]),
  "caption-1",
  "caption-2",
  "action-1",
  "action-2",
];

describe("design tokens", () => {
  it("clears Tailwind's default theme", () => {
    expect(css).toContain("--*: initial;");
  });

  it("defines the 16 text styles as utilities", () => {
    expect(textStyles).toHaveLength(16);
    for (const name of textStyles) {
      expect(css).toContain(`@utility text-${name} {`);
    }
  });

  it("defines Mobile values by default and Desktop at the layout switch", () => {
    expect(css).toContain("--typography-heading-heading-1-size: 2rem;");
    const desktop = css.slice(css.indexOf("@media (width >= theme("));
    expect(desktop).toContain("--typography-heading-heading-1-size: 3.5rem;");
  });

  it("defines the layout breakpoint, shadows, radius, stroke and spacing", () => {
    expect(css).toMatch(/--breakpoint-layout: \d+rem;/);
    for (const level of [1, 2, 3]) {
      expect(css).toContain(`--shadow-level-${level}:`);
    }
    expect(css).toContain("--radius-xlarge: 0.5rem;");
    expect(css).toContain("--stroke-small: 1px;");
    expect(css).toContain("--spacing-xxxlarge: 1rem;");
  });

  it("zeroes every motion duration and the reveal rise under reduced motion", () => {
    const reduced = css.slice(css.indexOf("prefers-reduced-motion"));
    for (const token of [
      "hover-duration",
      "reveal-duration",
      "reveal-stagger",
      "crossfade-duration",
    ]) {
      expect(reduced).toContain(`--motion-${token}: 0ms;`);
    }
    expect(reduced).toContain("--motion-reveal-rise: 0px;");
  });

  it("keeps the old placeholder tokens out", () => {
    expect(css).not.toMatch(/--color-(primary|accent|muted)\b/);
  });

  it("defines every variable it references", () => {
    const defined = new Set(
      [...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]),
    );
    const missing = [...css.matchAll(/var\((--[\w-]+)/g)]
      .map((match) => match[1])
      .filter(
        (name) =>
          !defined.has(name) &&
          ![
            "--font-plus-jakarta-sans",
            "--font-ibm-plex-sans",
            "--font-inter-face",
          ].includes(name),
      );
    expect(missing).toEqual([]);
  });

  it("defines negative spacing and a distinct bold Body 3 paragraph spacing", () => {
    expect(css).toContain("--spacing-negative-11xlarge: -8rem;");
    expect(css).toContain("--typography-body-body-3-bold-paragraph-spacing:");
  });
});
