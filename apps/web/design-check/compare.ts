import type { View } from "./targets";
import type {
  Box,
  Check,
  ElementSnapshot,
  Resolved,
  Rgba,
  Row,
  TextSpec,
} from "./types";

export const BOX_TOLERANCE = 1;
const OPACITY_TOLERANCE = 0.01;
const WRAPPER_TYPES = new Set(["F", "G", "S", "I", "C"]);
const WEIGHTS: Record<string, number> = {
  Light: 300,
  Regular: 400,
  Medium: 500,
  SemiBold: 600,
  Bold: 700,
};

type Finding = {
  check: string;
  ok: boolean;
  expected: unknown;
  measured: unknown;
};

export function tokenVariable(paint: string): string {
  return `--color-${paint.split("|")[0]!.replaceAll("/", "-")}`;
}

export function shadowVariable(effect: string): string {
  const level = /level\s*(\d+)/i.exec(effect)?.[1];
  return level ? `--shadow-level-${level}` : `--shadow-unknown`;
}

export function withinBox(actual: Box, expected: Box): boolean {
  return actual.every(
    (value, index) => Math.abs(value - expected[index]!) <= BOX_TOLERANCE,
  );
}

function distance(a: Box, b: Box): number {
  return a.reduce((sum, value, index) => sum + Math.abs(value - b[index]!), 0);
}

function contains(outer: Box, inner: Box): boolean {
  return (
    inner[0] >= outer[0] &&
    inner[1] >= outer[1] &&
    inner[0] + inner[2] <= outer[0] + outer[2] &&
    inner[1] + inner[3] <= outer[1] + outer[3]
  );
}

function union(boxes: Box[]): Box {
  const left = Math.min(...boxes.map((box) => box[0]));
  const top = Math.min(...boxes.map((box) => box[1]));
  const right = Math.max(...boxes.map((box) => box[0] + box[2]));
  const bottom = Math.max(...boxes.map((box) => box[1] + box[3]));
  return [left, top, right - left, bottom - top];
}

export function hex([r, g, b, a]: Rgba): string {
  const channels = [r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("");
  return a >= 1 ? `#${channels}` : `#${channels} alpha ${a.toFixed(2)}`;
}

function paintColor(paint: string, resolved: Resolved): Rgba | null {
  const name = paint.split("|")[0]!;
  if (name.startsWith("raw:#")) {
    const value = parseInt(name.slice(5), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255, 1];
  }
  return resolved.colors[tokenVariable(name)] ?? null;
}

function sameColor(
  actual: Rgba,
  expected: Rgba,
  elementOpacity: number,
  expectedOpacity: number,
): boolean {
  const rgb = [0, 1, 2].every(
    (index) => Math.abs(actual[index]! - expected[index]!) < 0.5,
  );
  const alpha = (elementOpacity * actual[3]) / (expected[3] || 1);
  return rgb && Math.abs(alpha - expectedOpacity) <= OPACITY_TOLERANCE;
}

function describeColor(color: Rgba, opacity: number): string {
  return opacity >= 1 ? hex(color) : `${hex(color)} opacity ${opacity}`;
}

function colorFinding(
  check: string,
  paint: string,
  actual: { color: Rgba; opacity: number }[],
  expectedOpacity: number,
  resolved: Resolved,
): Finding {
  const expected = paintColor(paint, resolved);
  const label = paint.split("|")[0]!;
  if (expected === null) {
    return {
      check,
      ok: false,
      expected: `${label} (${tokenVariable(paint)})`,
      measured: "token is not defined in the theme",
    };
  }
  const match = actual.find((candidate) =>
    sameColor(candidate.color, expected, candidate.opacity, expectedOpacity),
  );
  const shown = match ?? actual.find(({ color }) => color[3] > 0) ?? actual[0];
  return {
    check,
    ok: match !== undefined,
    expected: `${label} ${describeColor(expected, expectedOpacity)}`,
    measured: shown ? describeColor(shown.color, shown.opacity) : "none",
  };
}

function paintedWith(element: ElementSnapshot, row: Row) {
  const own = (color: Rgba) => ({ color, opacity: element.opacity });
  const colors = [own(element.background)];
  if (element.svg && element.svgFill) colors.push(own(element.svgFill));
  if (row.type === "V") colors.push(own(element.color));
  return colors;
}

function fillFinding(
  row: Row,
  fill: string,
  element: ElementSnapshot,
  opacity: number,
  resolved: Resolved,
): Finding {
  if (fill === "image") {
    const image =
      ["img", "svg", "video", "picture", "canvas", "image"].includes(
        element.tag,
      ) || element.backgroundImage.includes("url(");
    return {
      check: "fill",
      ok: image,
      expected: "image",
      measured: image ? "image" : element.tag,
    };
  }
  if (fill.startsWith("gradient")) {
    const ok = element.backgroundImage.includes("gradient(");
    return {
      check: "fill",
      ok,
      expected: fill,
      measured: element.backgroundImage,
    };
  }
  return colorFinding(
    "fill",
    fill,
    paintedWith(element, row),
    opacity,
    resolved,
  );
}

function strokeFinding(
  stroke: string,
  element: ElementSnapshot,
  opacity: number,
  resolved: Resolved,
): Finding {
  const weight = Number(stroke.split("|")[1] ?? 1);
  const sized = element.lines.filter(
    (line) => Math.abs(line.width - weight) < 0.05,
  );
  const candidates = sized.map((line) => ({
    color: line.color,
    opacity: element.opacity,
  }));
  if (element.box[2] <= weight || element.box[3] <= weight) {
    candidates.push({ color: element.background, opacity: element.opacity });
  }
  const finding = colorFinding("stroke", stroke, candidates, opacity, resolved);
  return {
    ...finding,
    expected: `${String(finding.expected)} weight ${weight}`,
    measured:
      candidates.length > 0
        ? `${String(finding.measured)} weight ${sized[0]?.width ?? weight}`
        : `no ${weight}px line (found ${element.lines.map((l) => l.width).join(", ") || "none"})`,
  };
}

function pixels(value: string, size: number): number {
  const number = parseFloat(value);
  return value.endsWith("%") ? (number / 100) * size : number;
}

function normalFamily(family: string): string {
  return family.toLowerCase().replace(/[^a-z]/g, "");
}

function textFindings(
  spec: TextSpec,
  element: ElementSnapshot,
): Finding | null {
  const [, family, weight, size, lineHeight, letterSpacing, letterCase] = spec;
  const actual = element.text;
  if (actual === null) {
    return {
      check: "text",
      ok: false,
      expected: "text",
      measured: `<${element.tag}> without text`,
    };
  }
  const expected: Record<string, unknown> = {};
  const measured: Record<string, unknown> = {};
  const differ = (key: string, want: unknown, got: unknown) => {
    expected[key] = want;
    measured[key] = got;
  };
  if (
    family !== "mixed" &&
    !normalFamily(actual.family.split(",")[0]!).includes(normalFamily(family))
  ) {
    differ("family", family, actual.family.split(",")[0]);
  }
  if (WEIGHTS[weight] !== undefined && WEIGHTS[weight] !== actual.weight) {
    differ("weight", WEIGHTS[weight], actual.weight);
  }
  if (Math.abs(actual.size - size) > 0.01) differ("size", size, actual.size);
  const wantedLine = pixels(lineHeight, size);
  if (
    Number.isFinite(wantedLine) &&
    (actual.lineHeight === null ||
      Math.abs(actual.lineHeight - wantedLine) > 0.05)
  ) {
    differ("lineHeight", wantedLine, actual.lineHeight ?? "normal");
  }
  const wantedSpacing = pixels(letterSpacing, size);
  if (Math.abs(actual.letterSpacing - wantedSpacing) > 0.05) {
    differ("letterSpacing", wantedSpacing, actual.letterSpacing);
  }
  const transform =
    { UPPER: "uppercase", LOWER: "lowercase", TITLE: "capitalize" }[
      letterCase
    ] ?? "none";
  if (actual.transform !== transform) {
    differ("case", transform, actual.transform);
  }
  const ok = Object.keys(expected).length === 0;
  return {
    check: "text",
    ok,
    expected: ok ? (spec[0] ?? spec.slice(1).join(" ")) : expected,
    measured: ok ? "matches" : measured,
  };
}

function propertyFindings(
  row: Row,
  element: ElementSnapshot,
  opacity: number,
  textSpecs: TextSpec[],
  resolved: Resolved,
): Finding[] {
  if (row.type === "repeat") return [];
  const findings: Finding[] = [];
  const isText = row.type === "T";
  if (isText) {
    const spec = row.text === undefined ? undefined : textSpecs[row.text];
    const style = spec ? textFindings(spec, element) : null;
    if (style) findings.push(style);
    if (row.fill) {
      const text = element.text;
      findings.push(
        colorFinding(
          "fill",
          row.fill,
          text ? [{ color: text.color, opacity: text.opacity }] : [],
          opacity,
          resolved,
        ),
      );
    }
  } else if (row.fill) {
    findings.push(fillFinding(row, row.fill, element, opacity, resolved));
  }
  if (row.stroke) {
    findings.push(strokeFinding(row.stroke, element, opacity, resolved));
  }
  if (row.radius !== undefined) {
    const limit = Math.min(element.box[2], element.box[3]) / 2;
    const ok =
      Math.abs(element.radius - row.radius) < 0.05 ||
      (row.radius >= limit && element.radius >= limit - BOX_TOLERANCE);
    findings.push({
      check: "radius",
      ok,
      expected: row.radius,
      measured: element.radius,
    });
  }
  if (row.effect) {
    const variable = shadowVariable(row.effect);
    const wanted = resolved.shadows[variable] ?? null;
    findings.push({
      check: "effect",
      ok: wanted !== null && element.shadow === wanted,
      expected: `${row.effect} ${wanted ?? `(${variable} is not defined)`}`,
      measured: element.shadow,
    });
  }
  return findings;
}

export function expectedOpacity(rows: View["rows"], index: number): number {
  const row = rows[index]!;
  return rows.slice(0, index).reduce((product, parent) => {
    const wraps =
      parent.opacity !== undefined &&
      !parent.sibling &&
      WRAPPER_TYPES.has(parent.type) &&
      parent.box !== null &&
      row.box !== null &&
      contains(parent.box, row.box);
    return wraps ? product * parent.opacity! : product;
  }, row.opacity ?? 1);
}

function isPlainWrapper(row: Row): boolean {
  return (
    WRAPPER_TYPES.has(row.type) &&
    !row.fill &&
    !row.stroke &&
    !row.effect &&
    row.radius === undefined
  );
}

export function compareView(
  target: string,
  view: View,
  elements: ElementSnapshot[],
  textSpecs: TextSpec[],
  resolved: Resolved,
): Check[] {
  const checks: Check[] = [];
  const matched: (Box | null)[] = view.rows.map(() => null);
  const unmatched: number[] = [];
  const base = { target, node: view.node, width: view.width };

  view.rows.forEach((row, index) => {
    const name = `${index} ${row.type} "${row.name}"`;
    if (row.box === null) {
      checks.push({
        ...base,
        row: name,
        check: "box",
        status: "not-checkable",
        note: "outside the full-bleed and content column rules for this width",
      });
      return;
    }
    const placed = row as Row;
    const opacity = expectedOpacity(view.rows, index);
    if (opacity === 0) {
      checks.push({
        ...base,
        row: name,
        check: "box",
        status: "not-checkable",
        note: "the layer is invisible in Figma",
      });
      return;
    }
    const named = elements.filter((element) => element.figma === row.name);
    const pool = named.length > 0 ? named : elements;
    let candidates = pool.filter((element) =>
      withinBox(element.box, placed.box),
    );
    if (row.type === "T") {
      const withText = candidates.filter((element) => element.text !== null);
      if (withText.length > 0) candidates = withText;
    }
    if (candidates.length === 0) {
      unmatched.push(index);
      return;
    }
    const ranked = candidates
      .map((element) => {
        const findings = propertyFindings(
          placed,
          element,
          opacity,
          textSpecs,
          resolved,
        );
        return {
          element,
          findings,
          failures: findings.filter((finding) => !finding.ok).length,
        };
      })
      .sort(
        (a, b) =>
          a.failures - b.failures ||
          distance(a.element.box, placed.box) -
            distance(b.element.box, placed.box),
      );
    const best = ranked[0]!;
    matched[index] = best.element.box;
    checks.push({
      ...base,
      row: name,
      check: "box",
      status: "pass",
      expected: placed.box,
      measured: best.element.box,
    });
    for (const finding of best.findings) {
      checks.push({
        ...base,
        row: name,
        check: finding.check,
        status: finding.ok ? "pass" : "fail",
        expected: finding.expected,
        measured: finding.measured,
      });
    }
  });

  for (const index of unmatched) {
    const row = view.rows[index] as Row;
    const name = `${index} ${row.type} "${row.name}"`;
    const inside = matched.filter(
      (box, other): box is Box =>
        other !== index &&
        box !== null &&
        contains(row.box, (view.rows[other] as Row).box),
    );
    const implied =
      isPlainWrapper(row) &&
      inside.length > 0 &&
      withinBox(union(inside), row.box);
    const nearest = [...elements].sort(
      (a, b) => distance(a.box, row.box) - distance(b.box, row.box),
    )[0];
    checks.push({
      ...base,
      row: name,
      check: "box",
      status: implied ? "pass" : "fail",
      expected: row.box,
      measured: implied ? union(inside) : (nearest?.box ?? "no element"),
      note: implied
        ? "layout wrapper implied by the rows inside it"
        : nearest
          ? `nearest element is <${nearest.tag}>; its other properties were not checked`
          : undefined,
    });
  }
  return checks;
}
