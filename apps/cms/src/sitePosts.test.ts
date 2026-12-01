import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import { handleSitePosts } from "./sitePosts";

const ask = async (query: string) => {
  const find = vi.fn(async () => ({ docs: [] }));
  const response = await handleSitePosts(
    new Request(`http://cms.invalid/api/site/posts?${query}`),
    async () => ({ find }) as unknown as Payload,
  );
  return { response, find };
};

const scope = "tenant=likutelaga&locale=en";

describe("the posts read", () => {
  it.each([
    "tenant=unknown&locale=en&source=all",
    scope,
    `${scope}&source=everything`,
    `${scope}&source=categories&category=1,x`,
    `${scope}&source=all&featured=-1`,
  ])("refuses %s", async (query) => {
    const { response, find } = await ask(query);
    expect(response.status).toBe(400);
    expect(find).not.toHaveBeenCalled();
  });

  it("asks only for the company's published posts, as the public", async () => {
    const { response, find } = await ask(`${scope}&source=all&page=abc`);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: { total: 0, page: 1, pageCount: 1, featured: null, items: [] },
    });
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "posts",
        overrideAccess: false,
        draft: false,
        where: {
          and: [
            { _status: { equals: "published" } },
            { "tenant.slug": { equals: "likutelaga" } },
          ],
        },
      }),
    );
  });

  it("reads nothing for a category listing without a category", async () => {
    const { find } = await ask(`${scope}&source=currentCategory&q=alum`);
    expect(find).not.toHaveBeenCalled();
  });
});
