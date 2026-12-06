import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import { handleSiteIrDocuments } from "./siteIrDocuments";

const ask = async (query: string) => {
  const find = vi.fn(async () => ({ docs: [{ id: 3 }] }));
  const response = await handleSiteIrDocuments(
    new Request(`http://cms.invalid/api/site/ir-documents?${query}`),
    async () => ({ find }) as unknown as Payload,
  );
  return { response, find };
};

describe("the investor documents read", () => {
  it.each([
    "tenant=unknown&locale=en&types=news",
    "locale=en&types=news",
    "tenant=likutelaga&locale=fr&types=news",
    "tenant=likutelaga&types=news",
    "tenant=likutelaga&locale=en",
    "tenant=likutelaga&locale=en&types=",
    "tenant=likutelaga&locale=en&types=news,prospectus",
  ])("refuses %s before reading", async (query) => {
    const { response, find } = await ask(query);
    expect(response.status).toBe(400);
    expect(find).not.toHaveBeenCalled();
  });
});
