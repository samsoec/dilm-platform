import type { Check, Status } from "./types";

const ORDER: Record<Status, number> = {
  fail: 0,
  "not-checkable": 1,
  pass: 2,
};

export function buildReport(targets: string[], checks: Check[]) {
  const count = (status: Status) =>
    checks.filter((check) => check.status === status).length;
  const summary = {
    result: count("fail") > 0 || checks.length === 0 ? "fail" : "pass",
    targets: targets.length,
    pass: count("pass"),
    fail: count("fail"),
    notCheckable: count("not-checkable"),
  };
  return {
    generatedAt: new Date().toISOString(),
    summary,
    targets,
    checks: [...checks].sort((a, b) => ORDER[a.status] - ORDER[b.status]),
  };
}

export function resultLine(
  summary: ReturnType<typeof buildReport>["summary"],
): string {
  return `design:check ${summary.result.toUpperCase()}: ${summary.targets} target(s), ${summary.pass} pass, ${summary.fail} fail, ${summary.notCheckable} not checkable`;
}

export function failureLine(check: Check): string {
  const detail =
    check.expected === undefined
      ? (check.note ?? "")
      : `expected ${JSON.stringify(check.expected)}, measured ${JSON.stringify(check.measured)}`;
  return `  ${check.target} @${check.width ?? "-"} ${check.check}${check.row ? ` [${check.row}]` : ""}: ${detail}`;
}
