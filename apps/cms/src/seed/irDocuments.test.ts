import { describe, expect, it } from "vitest";

import { IR_DOCUMENT_TYPES } from "../irDocumentTypes";
import {
  irSeedDate,
  irSeedPdf,
  irSeedTitle,
  SEEDED_IR_COUNTS,
} from "./irDocuments";

describe("IR seed documents", () => {
  it("covers every document type and paginates the Investor lists", () => {
    expect(Object.keys(SEEDED_IR_COUNTS).sort()).toEqual(
      [...IR_DOCUMENT_TYPES].sort(),
    );
    for (const count of Object.values(SEEDED_IR_COUNTS))
      expect(count).toBeGreaterThan(5);
  });

  it("gives every document a unique title and a past date", () => {
    const titles = new Set(
      [1, 2, 3].map((n) => irSeedTitle("DKU", "news", "en", n)),
    );
    expect(titles.size).toBe(3);
    expect(irSeedDate(1) > irSeedDate(2)).toBe(true);
    expect(irSeedDate(13) < irSeedDate(12)).toBe(true);
  });

  it("writes a PDF", () => {
    expect(irSeedPdf("Hello").subarray(0, 5).toString()).toBe("%PDF-");
  });
});
