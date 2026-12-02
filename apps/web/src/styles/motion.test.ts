import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const css = readFileSync(
  path.resolve(import.meta.dirname, "motion.css"),
  "utf8",
);
const guard = "@media screen and (prefers-reduced-motion: no-preference) {";

describe("motion styles", () => {
  it("hides and animates only on screen with motion allowed", () => {
    const [before, guarded] = css.split(guard);
    expect(before).not.toContain("data-reveal");
    expect(before).not.toContain("crossfade-in");
    const block = guarded!.slice(0, guarded!.indexOf("@keyframes"));
    expect(block.match(/\[data-reveal-state=/g)).toHaveLength(2);
    expect(block).toContain(".crossfade-in {");
    expect(guarded!.slice(block.length)).not.toContain("data-reveal");
  });

  it("moves only opacity and translate, so layout never shifts", () => {
    const frames = css.slice(css.indexOf("@keyframes"));
    expect(
      [...frames.matchAll(/^\s+([a-z-]+):/gm)].map((match) => match[1]),
    ).toEqual(["opacity", "translate", "opacity"]);
  });

  it("crossfades with opacity alone", () => {
    const frames = css.slice(css.indexOf("@keyframes crossfade"));
    expect([...frames.matchAll(/^\s+([a-z-]+):/gm)].map((m) => m[1])).toEqual([
      "opacity",
    ]);
  });
});
