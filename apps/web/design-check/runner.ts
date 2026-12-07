import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { Browser, Locator, Page } from "@playwright/test";
import { PNG } from "pngjs";

import { galleryPages } from "../src/gallery/pages";
import { UI_GALLERY_PATH } from "../src/gallery/enabled";

import { layoutProblems, snapshot } from "./browser";
import {
  compareView,
  expectedOpacity,
  shadowVariable,
  tokenVariable,
} from "./compare";
import {
  baselineRegion,
  crop,
  diffImages,
  isUndersized,
  MAX_DIFF_RATIO,
  overBackdrop,
} from "./pixels";
import {
  interactionFor,
  OVERFLOW_WIDTHS,
  viewsFor,
  type LoadedTarget,
  type View,
} from "./targets";
import type { Box, Check, Row } from "./types";

const DEFAULT_TENANT = "duniakimia";
const VIEWPORT_HEIGHT = 1080;
const FOCUSABLE = "input, textarea, select, button, a[href], [tabindex]";
const CHECK_MODE_CSS = `
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  transition: none !important;
  scroll-behavior: auto !important;
  caret-color: transparent !important;
}
`;
const HIDE_OVERLAYS_CSS = `
[data-slot="site-header"], [data-shell-overlay] { visibility: hidden !important; }
`;
const TRANSPARENT_CSS = `html, body { background: transparent !important; }`;

export type RunContext = {
  browser: Browser;
  port: number;
  outDir: string;
};

type Opened = { page: Page; root: Locator; interactionTarget: string | null };

async function open(
  context: RunContext,
  id: string,
  width: number,
): Promise<Opened | string> {
  const browserContext = await context.browser.newContext({
    viewport: { width, height: VIEWPORT_HEIGHT },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    bypassCSP: true,
  });
  await browserContext.addInitScript("globalThis.__name = (value) => value");
  const page = await browserContext.newPage();
  const origin = (tenant: string) =>
    `http://${tenant}.localhost:${context.port}`;
  const [pack, view, section] = id.split("/");
  let response = await page.goto(
    `${origin(DEFAULT_TENANT)}${UI_GALLERY_PATH}/${id}`,
  );
  let root = page.locator("[data-gallery-target] > :first-child").first();
  let css = CHECK_MODE_CSS;
  let interactionTarget: string | null = null;
  if (response?.status() === 200) {
    const wrapper = page.locator("[data-gallery-target]");
    if ((await wrapper.getAttribute("data-gallery-target")) === "fit") {
      css += TRANSPARENT_CSS;
    }
    interactionTarget = await wrapper.getAttribute("data-interaction-target");
  } else if (response?.status() !== 404) {
    await browserContext.close();
    return `${UI_GALLERY_PATH}/${id} answered ${response?.status()}`;
  } else {
    const route = galleryPages[`${pack}/${view}`];
    if (!route || !section) {
      await browserContext.close();
      return `no gallery entry "${id}" and no page route "${pack}/${view}"`;
    }
    response = await page.goto(`${origin(route.tenant)}${route.path}`);
    if (response?.status() !== 200) {
      await browserContext.close();
      return `${route.path} answered ${response?.status()}`;
    }
    root = page.locator(`[data-section="${section}"]`).first();
    css += HIDE_OVERLAYS_CSS;
  }
  await page.addStyleTag({ content: css });
  if ((await root.count()) === 0) {
    await browserContext.close();
    return `nothing rendered for "${id}" (pages mark sections with data-section)`;
  }
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = "eager";
        return image.decode().catch(() => undefined);
      }),
    );
    await document.fonts.ready;
    for (const video of document.querySelectorAll("video")) video.pause();
  });
  return { page, root, interactionTarget };
}

async function interact(
  { page, root, interactionTarget }: Opened,
  kind: "hover" | "focus",
): Promise<string | null> {
  const selector =
    interactionTarget ?? (kind === "focus" ? FOCUSABLE : undefined);
  let element = root;
  if (selector) {
    const inside = root.locator(selector).first();
    if ((await inside.count()) > 0) element = inside;
    else if (!(await root.evaluate((node, s) => node.matches(s), selector))) {
      return `nothing matches "${selector}" to ${kind}`;
    }
  }
  try {
    if (kind === "hover") {
      await element.hover({ timeout: 3000 });
    } else {
      await page.keyboard.press("Shift");
      await element.focus({ timeout: 3000 });
    }
  } catch (error) {
    return `could not ${kind}: ${String(error).split("\n")[0]}`;
  }
  return null;
}

function fileName(id: string, width: number, kind: string): string {
  return `${id.replaceAll("/", "--")}@${width}.${kind}.png`;
}

export async function pixelCheck(
  context: RunContext,
  { page, root }: Pick<Opened, "page" | "root">,
  target: string,
  view: View,
): Promise<Check> {
  const base = { target, node: view.node, width: view.width, check: "pixels" };
  const skip = (note: string): Check => ({
    ...base,
    status: "not-checkable",
    note,
  });
  const refuse = (note: string): Check => ({
    ...base,
    status: "fail",
    note,
  });
  if (!view.baseline) return skip("no Figma frame at this width: boxes only");
  if (!existsSync(view.baseline)) {
    return refuse(`baseline has not been fetched: ${view.baseline}`);
  }
  const baseline = PNG.sync.read(readFileSync(view.baseline));
  const region = baselineRegion(
    baseline,
    view.box,
    Boolean(view.rows[0]?.effect),
  );
  if (!region) {
    const sizes = `baseline is ${baseline.width}x${baseline.height}, box is ${view.box[2]}x${view.box[3]}`;
    return isUndersized(baseline, view.box)
      ? skip(sizes)
      : refuse(`${sizes}: the shadow bleed is not the same on every side`);
  }
  const origin = await root.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return { x: rect.x + window.scrollX, y: rect.y + window.scrollY };
  });
  const clip = {
    x: origin.x - region.margin,
    y: origin.y - region.marginTop,
    width: region.width,
    height: region.height,
  };
  if (clip.x < 0 || clip.y < 0) {
    return refuse("the shadow bleed does not fit: use a fit gallery frame");
  }
  const shot = PNG.sync.read(
    await page.screenshot({
      fullPage: true,
      clip,
      omitBackground: true,
      animations: "disabled",
    }),
  );
  const actual = new PNG({ width: region.width, height: region.height });
  PNG.bitblt(
    shot,
    actual,
    0,
    0,
    Math.min(shot.width, region.width),
    Math.min(shot.height, region.height),
    0,
    0,
  );
  const masks = view.rows.flatMap((row, index): Box[] =>
    row.type === "T" && row.box && expectedOpacity(view.rows, index) > 0
      ? [
          [
            row.box[0] + region.margin,
            row.box[1] + region.marginTop,
            row.box[2],
            row.box[3],
          ],
        ]
      : [],
  );
  const expected = crop(baseline, region.width, region.height);
  const topRow = view.rows[0];
  const filledToTheCorners = Boolean(topRow?.fill) && !topRow?.radius;
  const rendered = filledToTheCorners ? actual : overBackdrop(actual, expected);
  const result = diffImages(expected, rendered, masks);
  const pass = result.ratio <= MAX_DIFF_RATIO;
  const check: Check = {
    ...base,
    status: pass ? "pass" : "fail",
    expected: `at most ${MAX_DIFF_RATIO * 100}% outside text`,
    measured: `${(result.ratio * 100).toFixed(2)}% (${result.differing} of ${result.compared} pixels)`,
  };
  if (!pass) {
    const image = path.join(
      context.outDir,
      fileName(target, view.width, "diff"),
    );
    writeFileSync(image, PNG.sync.write(result.diff));
    writeFileSync(
      path.join(context.outDir, fileName(target, view.width, "actual")),
      PNG.sync.write(rendered),
    );
    check.image = image;
    check.note = `baseline ${view.baseline}`;
  }
  return check;
}

async function checkView(
  context: RunContext,
  loaded: LoadedTarget,
  view: View,
): Promise<Check[]> {
  const id = loaded.target.id;
  const base = { target: id, node: view.node, width: view.width };
  const opened = await open(context, id, view.width);
  if (typeof opened === "string") {
    return [{ ...base, check: "render", status: "fail", note: opened }];
  }
  try {
    const checks: Check[] = [];
    const interaction = interactionFor(id);
    if (interaction) {
      const problem = await interact(opened, interaction);
      checks.push({
        ...base,
        check: interaction,
        status: problem ? "fail" : "pass",
        note: problem ?? `driven by Playwright ${interaction}`,
      });
    }
    const rows = view.rows as Row[];
    const paints = rows.flatMap((row) =>
      [row.fill, row.stroke].filter(
        (paint): paint is string => paint?.includes("/") ?? false,
      ),
    );
    const { elements, resolved } = await opened.root.evaluate(snapshot, {
      colors: [...new Set(paints.map(tokenVariable))],
      shadows: [
        ...new Set(
          rows.flatMap((row) =>
            row.effect ? [shadowVariable(row.effect)] : [],
          ),
        ),
      ],
    });
    checks.push(
      ...compareView(id, view, elements, loaded.pack.textSpecs, resolved),
    );
    checks.push(await pixelCheck(context, opened, id, view));
    return checks;
  } finally {
    await opened.page.context().close();
  }
}

async function checkLayout(
  context: RunContext,
  loaded: LoadedTarget,
  width: number,
): Promise<Check[]> {
  const id = loaded.target.id;
  const node = Object.values(loaded.target.widths).at(-1)?.node ?? null;
  const base = { target: id, node, width };
  const opened = await open(context, id, width);
  if (typeof opened === "string") {
    return [{ ...base, check: "render", status: "fail", note: opened }];
  }
  try {
    const problems = await opened.root.evaluate(layoutProblems);
    return (["overflow", "overlap"] as const).map((check) => ({
      ...base,
      check,
      status: problems[check].length > 0 ? "fail" : "pass",
      expected: "none",
      measured: problems[check].length > 0 ? problems[check] : "none",
    }));
  } finally {
    await opened.page.context().close();
  }
}

export async function checkTarget(
  context: RunContext,
  loaded: LoadedTarget,
): Promise<Check[]> {
  const checks: Check[] = [];
  const jobs = [
    ...viewsFor(loaded).map((view) => () => checkView(context, loaded, view)),
    ...OVERFLOW_WIDTHS.map(
      (width) => () => checkLayout(context, loaded, width),
    ),
  ];
  for (const job of jobs) {
    try {
      checks.push(...(await job()));
    } catch (error) {
      checks.push({
        target: loaded.target.id,
        node: null,
        width: null,
        check: "harness",
        status: "fail",
        note: String(error).split("\n").slice(0, 3).join(" "),
      });
    }
  }
  return checks;
}
