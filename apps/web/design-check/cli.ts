import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";

import { UI_GALLERY_ENV, UI_GALLERY_PATH } from "../src/gallery/enabled";

import { writeBrandImages } from "./brandImages";
import {
  writeCardImages,
  writeCertificateImages,
  writePostBodyImages,
  writeReportCoverImages,
} from "./cardImages";
import { buildReport, failureLine, resultLine } from "./report";
import { checkTarget } from "./runner";
import {
  findPacksDir,
  loadPacks,
  parseTargetArgs,
  selectTargets,
} from "./targets";
import type { Check } from "./types";

const USAGE = `Usage: pnpm --filter @dilm/web design:check -- --targets <id> [<id> ...] [--no-build]

Builds the web app with the /_ui gallery and fixture content, then checks each
target against its Figma reference pack: boxes, tokens, text styles and
pixels at 390, 1512 and 1920 (components at their intrinsic size), hover and
focus states, and overflow and overlap at 768, 1024 and 1280.

  --targets   pack target ids, separated by spaces or commas. A prefix such as
              components/button selects every target below it.
  --no-build  reuse the last design:check build.

Writes apps/web/design-report/design-report.json with diff images beside it.
Packs are read from DESIGN_PACKS_DIR, else docs/design/figma of this checkout,
else of the main worktree. Brand images are cropped from their assets/brand
folder, and card images copied from assets, into public/media (gitignored).
First run: install the browser with
pnpm --filter @dilm/web exec playwright install chromium.

Exits 0 when nothing fails, 1 when a check fails, 2 when it cannot run.
The format of the packs is in apps/web/design-check/README.md.`;

const FAILURES_SHOWN = 20;
const MAX_LOG = 4000;
const appDir = path.resolve(import.meta.dirname, "..");
const env: NodeJS.ProcessEnv = {
  ...process.env,
  NODE_ENV: "production",
  [UI_GALLERY_ENV]: "1",
  RUNTIME_CONFIG_SOURCE: "env",
  CMS_URL: "http://fixture.invalid",
  CONTENT_TRANSPORT: "fixture",
  SITE_STAGE: "staging",
  REVALIDATE_SECRET: "design-check-only-not-a-secret",
};
const next = path.join(appDir, "node_modules/.bin/next");

function build() {
  const result = spawnSync(next, ["build"], {
    cwd: appDir,
    env,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `next build failed:\n${`${result.stdout}${result.stderr}`.slice(-MAX_LOG)}`,
    );
  }
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const address = server.address();
      server.close(() =>
        typeof address === "object" && address
          ? resolve(address.port)
          : reject(new Error("no free port")),
      );
    });
  });
}

function galleryStatus(port: number): Promise<number> {
  return new Promise((resolve) => {
    get(
      {
        host: "localhost",
        port,
        path: UI_GALLERY_PATH,
        headers: { host: `duniakimia.localhost:${port}` },
      },
      (response) => {
        response.resume();
        resolve(response.statusCode ?? 0);
      },
    ).on("error", () => resolve(0));
  });
}

async function waitForGallery(port: number, server: ChildProcess) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const status = await galleryStatus(port);
    if (status === 200) return;
    if (status !== 0) {
      throw new Error(
        `${UI_GALLERY_PATH} answered ${status}: rebuild without --no-build`,
      );
    }
    if (server.exitCode !== null) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("next start did not become ready");
}

export async function main(
  args: string[],
  outDir = path.join(appDir, "design-report"),
): Promise<number> {
  if (args.includes("--help") || args.includes("-h")) {
    console.log(USAGE);
    return 0;
  }
  rmSync(outDir, { recursive: true, force: true });
  const ids = parseTargetArgs(args);
  if (ids.length === 0) {
    console.error(USAGE);
    return 2;
  }
  const packsDir = findPacksDir(path.resolve(appDir, "../.."));
  const { selected, unknown } = selectTargets(loadPacks(packsDir), ids);
  mkdirSync(outDir, { recursive: true });
  const checks: Check[] = unknown.map((id) => ({
    target: id,
    node: null,
    width: null,
    check: "pack",
    status: "fail",
    note: `no reference pack target "${id}" under ${packsDir}`,
  }));

  if (selected.length > 0) {
    writeBrandImages(
      path.join(packsDir, "assets/brand"),
      path.join(appDir, "public/media"),
    );
    writeCardImages(
      path.join(packsDir, "assets"),
      path.join(appDir, "public/media"),
    );
    writeCertificateImages(
      path.join(packsDir, "components/baselines"),
      path.join(appDir, "public/media"),
    );
    writePostBodyImages(
      path.join(packsDir, "publication/baselines"),
      path.join(appDir, "public/media"),
    );
    writeReportCoverImages(
      path.join(packsDir, "investor/baselines"),
      path.join(appDir, "public/media"),
    );
    if (!args.includes("--no-build")) build();
    const port = await freePort();
    const server = spawn(next, ["start", "--port", String(port)], {
      cwd: appDir,
      env,
      stdio: "ignore",
    });
    try {
      await waitForGallery(port, server);
      const browser = await chromium.launch();
      try {
        for (const target of selected) {
          checks.push(
            ...(await checkTarget({ browser, port, outDir }, target)),
          );
        }
      } finally {
        await browser.close();
      }
    } finally {
      server.kill();
    }
  }

  const report = buildReport(
    [...selected.map(({ target }) => target.id), ...unknown],
    checks,
  );
  const file = path.join(outDir, "design-report.json");
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  const failures = report.checks.filter((check) => check.status === "fail");
  for (const check of failures.slice(0, FAILURES_SHOWN)) {
    console.log(failureLine(check));
  }
  if (failures.length > FAILURES_SHOWN) {
    console.log(`  ... ${failures.length - FAILURES_SHOWN} more in the report`);
  }
  console.log(resultLine(report.summary));
  console.log(file);
  return report.summary.result === "pass" ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 2;
    },
  );
}
