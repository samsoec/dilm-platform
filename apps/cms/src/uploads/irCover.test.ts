import { describe, expect, it, vi } from "vitest";

import { irSeedPdf } from "../seed/irDocuments";
import { generateCover, renderFirstPage } from "./irCover";

const pdf = irSeedPdf("Annual report 2025");

function run(args: Record<string, unknown>, create = vi.fn()) {
  const logger = { error: vi.fn() };
  const req = {
    payload: { create, logger },
    file: { data: pdf, mimetype: "application/pdf", name: "a.pdf", size: 1 },
    ...((args.req as object) ?? {}),
  };
  const result = generateCover({
    data: {},
    operation: "create",
    originalDoc: undefined,
    ...args,
    req,
  } as never);
  return { result: Promise.resolve(result), create, logger };
}

describe("renderFirstPage", () => {
  it("renders page 1 to a JPEG", async () => {
    const image = await renderFirstPage(pdf);
    expect(image.subarray(0, 2).toString("hex")).toBe("ffd8");
  });
});

describe("generateCover", () => {
  it("leaves a data-only update with the skip flag untouched", async () => {
    const { result, create } = run({
      data: { coverImage: 11, coverGenerated: true },
      originalDoc: { coverImage: null },
      req: { context: { skipCoverGeneration: true }, file: undefined },
    });
    expect(await result).toMatchObject({
      coverImage: 11,
      coverGenerated: true,
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("stores the render as the cover and marks it generated", async () => {
    const create = vi.fn().mockResolvedValue({ id: 7 });
    const { result } = run({ data: { title: "T", tenant: 3 } }, create);
    expect(await result).toMatchObject({ coverImage: 7, coverGenerated: true });
    expect(create.mock.calls[0]![0].data).toMatchObject({
      alt: "T",
      tenant: 3,
    });
  });

  it("never overwrites a manual cover", async () => {
    const { result, create } = run({
      data: { title: "T" },
      originalDoc: { coverImage: 5, coverGenerated: false },
    });
    expect(await result).not.toHaveProperty("coverImage");
    expect(create).not.toHaveBeenCalled();
  });

  it("regenerates a generated cover when the PDF is replaced", async () => {
    const create = vi.fn().mockResolvedValue({ id: 9 });
    const { result } = run(
      {
        data: { title: "T" },
        originalDoc: { coverImage: 5, coverGenerated: true },
      },
      create,
    );
    expect(await result).toMatchObject({ coverImage: 9, coverGenerated: true });
  });

  it("treats a cover chosen by the editor as manual", async () => {
    const { result, create } = run({
      data: { coverImage: 11 },
      originalDoc: { coverImage: 5, coverGenerated: true },
    });
    expect(await result).toMatchObject({
      coverImage: 11,
      coverGenerated: false,
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("saves without a cover and logs when the render fails", async () => {
    const create = vi.fn().mockRejectedValue(new Error("boom"));
    const { result, logger } = run({ data: { title: "T" } }, create);
    expect(await result).not.toHaveProperty("coverImage");
    expect(logger.error).toHaveBeenCalled();
  });
});
