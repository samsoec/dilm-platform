import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { PNG } from "pngjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { main } from "./cli";
import { pixelCheck } from "./runner";
import type { View } from "./targets";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "design-check-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function baseline(width: number, height: number): string {
  const file = path.join(dir, `${width}x${height}.png`);
  writeFileSync(file, PNG.sync.write(new PNG({ width, height })));
  return file;
}

function verdict(file: string | null) {
  const view: View = {
    width: 1920,
    node: "1:1",
    box: [0, 0, 10, 10],
    rows: [],
    baseline: file,
  };
  const opened = { root: { evaluate: async () => ({ x: 0, y: 0 }) } };
  return pixelCheck(
    { outDir: dir } as never,
    opened as never,
    "components/x",
    view,
  );
}

describe("pixel verdict", () => {
  it("fails when the pack's baseline file is absent", async () => {
    const check = await verdict(path.join(dir, "missing.png"));
    expect(check.status).toBe("fail");
  });

  it("fails when the shadow bleed does not fit the gallery frame", async () => {
    const check = await verdict(baseline(34, 34));
    expect(check).toMatchObject({ status: "fail" });
    expect(check.note).toContain("does not fit");
  });

  it("fails when the bleed differs between sides", async () => {
    expect((await verdict(baseline(15, 15))).status).toBe("fail");
  });

  it("skips widths without a frame and undersized baselines", async () => {
    expect((await verdict(null)).status).toBe("not-checkable");
    expect((await verdict(baseline(8, 10))).status).toBe("not-checkable");
  });
});

describe("a run that cannot start", () => {
  function staleReport(): string {
    const file = path.join(dir, "design-report.json");
    writeFileSync(file, '{ "summary": { "result": "pass" } }');
    return file;
  }

  it("removes the old report when no target is given", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const file = staleReport();
    expect(await main([], dir)).toBe(2);
    expect(existsSync(file)).toBe(false);
  });

  it("removes the old report when the packs are missing", async () => {
    vi.stubEnv("DESIGN_PACKS_DIR", path.join(dir, "no-packs"));
    const file = staleReport();
    await expect(main(["--targets", "x"], dir)).rejects.toThrow(
      "No reference packs",
    );
    expect(existsSync(file)).toBe(false);
  });
});
