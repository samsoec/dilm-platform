import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Box, Pack, PackTarget, Row, TargetView } from "./types";

export const OVERFLOW_WIDTHS = [768, 1024, 1280];
const DESKTOP = 1920;
const DERIVED = 1512;
const SHIFT = (DESKTOP - DERIVED) / 2;
const CONTENT_LEFT = 360;
const CONTENT_RIGHT = 1560;

export type LoadedTarget = {
  target: PackTarget;
  pack: Pack;
  dir: string;
};

export type View = {
  width: number;
  node: string;
  box: Box;
  rows: (Row | (Omit<Row, "box"> & { box: null }))[];
  baseline: string | null;
};

export function findPacksDir(
  repoRoot: string,
  env: Record<string, string | undefined> = process.env,
): string {
  if (env.DESIGN_PACKS_DIR) return path.resolve(env.DESIGN_PACKS_DIR);
  const local = path.join(repoRoot, "docs/design/figma");
  if (existsSync(local)) return local;
  const commonDir = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { cwd: repoRoot, encoding: "utf8" },
  ).trim();
  return path.join(path.dirname(commonDir), "docs/design/figma");
}

export function loadPacks(packsDir: string): LoadedTarget[] {
  if (!existsSync(packsDir)) {
    throw new Error(
      `No reference packs at ${packsDir}. Set DESIGN_PACKS_DIR to the folder that holds <pack>/pack.json.`,
    );
  }
  return readdirSync(packsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const dir = path.join(packsDir, entry.name);
      const file = path.join(dir, "pack.json");
      if (!existsSync(file)) return [];
      const pack = JSON.parse(readFileSync(file, "utf8")) as Pack;
      return pack.targets.map((target) => ({ target, pack, dir }));
    });
}

export function parseTargetArgs(args: string[]): string[] {
  const ids: string[] = [];
  let collecting = false;
  for (const arg of args) {
    if (arg === "--") continue;
    if (arg === "--targets") collecting = true;
    else if (arg.startsWith("--targets=")) {
      collecting = true;
      ids.push(arg.slice("--targets=".length));
    } else if (arg.startsWith("--")) collecting = false;
    else if (collecting) ids.push(arg);
  }
  return ids
    .flatMap((id) => id.split(","))
    .map((id) => id.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export function selectTargets(
  all: LoadedTarget[],
  ids: string[],
): { selected: LoadedTarget[]; unknown: string[] } {
  const selected = new Map<string, LoadedTarget>();
  const unknown: string[] = [];
  for (const id of ids) {
    const matches = all.filter(
      ({ target }) => target.id === id || target.id.startsWith(`${id}/`),
    );
    if (matches.length === 0) unknown.push(id);
    for (const match of matches) selected.set(match.target.id, match);
  }
  return { selected: [...selected.values()], unknown };
}

function deriveFullBleed([x, y, w, h]: Box): Box | null {
  return x === 0 && w === DESKTOP ? [0, y, DERIVED, h] : null;
}

export function deriveBox([x, y, w, h]: Box): Box | null {
  if (x === 0 && w === DESKTOP) return [0, y, DERIVED, h];
  if (x >= CONTENT_LEFT && x + w <= CONTENT_RIGHT) return [x - SHIFT, y, w, h];
  return null;
}

function clampToViewport(view: TargetView, width: number): Row[] {
  const rootWidth = view.box[2];
  if (rootWidth <= width) return view.rows;
  return view.rows.map((row) =>
    row.box[0] === 0 && row.box[2] === rootWidth
      ? { ...row, box: [0, row.box[1], width, row.box[3]] as Box }
      : row,
  );
}

const FULL_BLEED_ONLY = ["shell/navbar/"];

export function viewsFor({ target, dir }: LoadedTarget): View[] {
  const views: View[] = [];
  for (const [key, view] of Object.entries(target.widths)) {
    const width = key === "intrinsic" ? DESKTOP : Number(key);
    const clamped = Math.min(view.box[2], width);
    views.push({
      width,
      node: view.node,
      box: [view.box[0], view.box[1], clamped, view.box[3]],
      rows: clampToViewport(view, width),
      baseline: view.baseline ? path.join(dir, view.baseline) : null,
    });
  }
  const desktop = target.widths[String(DESKTOP)];
  if (desktop && desktop.box[0] === 0 && desktop.box[2] >= DESKTOP) {
    views.push({
      width: DERIVED,
      node: desktop.node,
      box: [0, desktop.box[1], DERIVED, desktop.box[3]],
      rows: clampToViewport(desktop, DESKTOP).map((row) => ({
        ...row,
        box: FULL_BLEED_ONLY.some((prefix) => target.id.startsWith(prefix))
          ? deriveFullBleed(row.box)
          : deriveBox(row.box),
      })),
      baseline: null,
    });
  }
  return views.sort((a, b) => a.width - b.width);
}

export function interactionFor(id: string): "hover" | "focus" | null {
  const match = /[-/](hover|focus)$/.exec(id);
  return match ? (match[1] as "hover" | "focus") : null;
}
