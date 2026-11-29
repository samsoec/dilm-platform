import { describe, expect, it, vi } from "vitest";

import { fixtureTransport } from "../../content/transport";
import { readJobTitle } from "./job";

vi.mock("next/cache", () => ({
  unstable_cache: () => {
    throw new Error("A job check must not be cached.");
  },
}));

const scope = { tenant: "indoacid", locale: "en" } as const;
const path = "/api/site/jobs/42?tenant=indoacid&locale=en";

describe("readJobTitle", () => {
  it("reads the title of the tenant's job, uncached", async () => {
    const transport = fixtureTransport({
      [path]: { ...scope, id: 42, title: "Process Engineer" },
    });
    expect(await readJobTitle(scope, 42, { transport })).toBe(
      "Process Engineer",
    );
  });

  it("answers null for a job the CMS does not publish", async () => {
    expect(
      await readJobTitle(scope, 42, { transport: fixtureTransport({}) }),
    ).toBeNull();
  });

  it.each([
    ["another tenant", { ...scope, tenant: "likutelaga", id: 42, title: "x" }],
    ["another job", { ...scope, id: 7, title: "x" }],
  ])("fails on an answer for %s", async (_name, answer) => {
    const transport = fixtureTransport({ [path]: answer });
    await expect(readJobTitle(scope, 42, { transport })).rejects.toThrow();
  });
});
